  /* ===== Sitebreak: a pixel-art 5v5 tactical hero shooter, top-down (inspired by tactical hero shooters; all original agents, guns and map).
     Map "Frostline" (48x66 tiles of 12px, hand-laid in SBMAP): attackers spawn at the bottom, defenders at the top, sites A (west) and B (east),
     mid courtyard with a frozen pond you can see and shoot across but not walk on. Attackers carry the Charge and plant it on a site;
     defenders stop them or defuse. First to 7 rounds, sides swap after 6. Buy phase with credits, 5 agents with Q (bought), E (free each
     round) and X (ultimate, 6 points). Hitscan guns with movement inaccuracy and spray bloom. Fog of war: you only see enemies your team
     has line of sight to (smokes block it). Bots: BFS flow fields, team plans (stage, execute, plant, post-plant, retake, rotate).
     Online via GregNet (mpKind 'sitebreak'): host runs everything; phones move themselves and send shots/casts/buys; 15 Hz snapshots +
     reliable event batches. Drawn into a small pixel buffer and scaled up with smoothing off. ===== */
  function makeSitebreak(sk) {
    const KEY = 'sitebreak', T = 12, MW = 48, MH = 66, VR = 330, SPD = 74, WIN = 7, HALF = 6;
    const KF = {"A": "01110100011000111111100011000110001", "B": "11110100011000111110100011000111110", "C": "01110100011000010000100001000101110", "D": "11110100011000110001100011000111110", "E": "11111100001000011110100001000011111", "F": "11111100001000011110100001000010000", "G": "01110100011000010111100011000101111", "H": "10001100011000111111100011000110001", "I": "01110001000010000100001000010001110", "J": "00111000100001000010000101001001100", "K": "10001100101010011000101001001010001", "L": "10000100001000010000100001000011111", "M": "10001110111010110101100011000110001", "N": "10001100011100110101100111000110001", "O": "01110100011000110001100011000101110", "P": "11110100011000111110100001000010000", "Q": "01110100011000110001101011001001101", "R": "11110100011000111110101001001010001", "S": "01111100001000001110000010000111110", "T": "11111001000010000100001000010000100", "U": "10001100011000110001100011000101110", "V": "10001100011000110001100010101000100", "W": "10001100011000110101101011010101010", "X": "10001100010101000100010101000110001", "Y": "10001100010101000100001000010000100", "Z": "11111000010001000100010001000011111", "0": "01110100011001110101110011000101110", "1": "00100011000010000100001000010001110", "2": "01110100010000100010001000100011111", "3": "11111000100010000010000011000101110", "4": "00010001100101010010111110001000010", "5": "11111100001111000001000011000101110", "6": "00110010001000011110100011000101110", "7": "11111000010001000100010000100001000", "8": "01110100011000101110100011000101110", "9": "01110100011000101111000010001001100", ".": "00000000000000000000000000110001100", ":": "00000011000110000000011000110000000", "'": "00100001000100000000000000000000000", "\"": "01010010101010000000000000000000000", "-": "00000000000000011111000000000000000", "!": "00100001000010000100001000000000100", "?": "01110100010000100010001000000000100", "+": "00000001000010011111001000010000000", "/": "00001000010001000100010001000010000", "(": "00010001000100001000010000010000010", ")": "01000001000001000010000100010001000", "·": "00000000000000001100011000000000000", "<": "00001000110011101111001110001100001", ">": "10000110001110011110111001100010000", "{": "00000001000111011111000000000000000", "}": "00000000000000011111011100010000000", "#": "01010111110101001010010101111101010", "&": "01100100101010001000101011001001101", ",": "00000000000000000000011000010001000"};
    const F3 = { '0': [7, 5, 5, 5, 7], '1': [2, 6, 2, 2, 7], '2': [7, 1, 7, 4, 7], '3': [7, 1, 3, 1, 7], '4': [5, 5, 7, 1, 1], '5': [7, 4, 7, 1, 7], '6': [7, 4, 7, 5, 7], '7': [7, 1, 1, 2, 2], '8': [7, 5, 7, 5, 7], '9': [7, 5, 7, 1, 7],
      A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7],
      ' ': [0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 2], ',': [0, 0, 0, 2, 4], ':': [0, 2, 0, 2, 0], '-': [0, 0, 7, 0, 0], '+': [0, 2, 7, 2, 0], '!': [2, 2, 2, 0, 2], '?': [6, 1, 2, 0, 2], '/': [1, 1, 2, 4, 4], "'": [2, 2, 0, 0, 0], '(': [1, 2, 2, 2, 1], ')': [4, 2, 2, 2, 4], '*': [0, 5, 2, 5, 0], '<': [1, 2, 4, 2, 1], '>': [4, 2, 1, 2, 4], '=': [0, 7, 0, 7, 0], '#': [5, 7, 5, 7, 5], '%': [5, 1, 2, 4, 5], '&': [2, 5, 2, 5, 3] };
    const SV = Object.assign({ diff: 1, ag: 0, mode: 0, w: 0, l: 0 }, QG.load(KEY, null) || {});
    const save = () => QG.save(KEY, SV);
    const SBMAP = [
      '################################################',
      '################################################',
      '##################dddddddddddd##################',
      '##################dddddddddddd##################',
      '##########,,,,,,,,dddddddddddd,,,,,,,,##########',
      '##########,,,,,,,,dddddddddddd,,,,,,,,##########',
      '##########,,,,,,,,dddddddddddd,,,,,,,,##########',
      '##########,,,#####dddddddddddd#####,,,##########',
      '###.......,,,...######,,,,######...,,,.......###',
      '###.......c.....######,,,,######.............###',
      '###..AAAAAAAAA..######,,,,######..BBBBBBBBc..###',
      '###..AAAAAAAAA..######,,,,###.....BBBBBBBBB..###',
      '###..AAccAAAAA..######,,,,###.....BBccBBBBB..###',
      '###..AAcAAAAAA..###,,,,,,,,,,.....BBBBBBBBB..###',
      '###..AAAAAAAAA..###,,,,,,,,,,.....BBBBBBBBB..###',
      '###..AAAAAAccA.....,,,,,c,,,,.....BBBBBBcBB..###',
      '###..AAAAAAAAA.....,,,,,,,,,,###..BBBBBBcBB..###',
      '###..AAAAAAAAA.....,c,,,,,,,,###..BBBBBBBBB..###',
      '###..cAAAAAAAc..###,,,,,,,,,,###..cBBBBBBBB..###',
      '###.............######....######...........c.###',
      '###.............######....######.............###',
      '####.....#############....############......####',
      '####.....#############....############......####',
      '####.....#############....############......####',
      '####.....#######,,,,,,,,,,,,,,,,######.c....####',
      '####.....#######,,,,,,,,,,,,,c,,######......####',
      '####.....#######,,,c,,,,,,,,,,,,............####',
      '####.....#######,,,,,,,,,,,,,,,,............####',
      '####..c..#######,,,,,~~~~~~,,,,,............####',
      '####.....#######,,,,,~~~~~~,,,,,######......####',
      '####............,,,,,~~~~~~,,,,,######....c.####',
      '####............,,,,,~~~~~~,,,,,######......####',
      '####............,,,,,,,,,,,,,,,,######......####',
      '####.....#######,,c,,,,,,,,,,,,,######......####',
      '####.....#######,,,,,,,,,,,,c,,,######......####',
      '####.....#######,,,,,,,,,,,,,,,,######......####',
      '####.....#######,,,,,,,,,,,,,,,,######......####',
      '####.....############,,,,,,###########......####',
      '####...c.############,,,,,,#####............####',
      '####.....############,,,,,,#####............####',
      '####.....############,,,,,,#####............####',
      '####............#####,,,,,,#####............####',
      '####............#####,,,,,,#####............####',
      '####......c.....#####,,,,,,#####.........c..####',
      '####............#####,,c,,,#####............####',
      '####............#####,,,,,,#####............####',
      '####.............####,,,,,,####.............####',
      '####.............####,,,,,,####.............####',
      '####.............####,,,,,,####.....c.......####',
      '####.c......c....####,,,,,,####.............####',
      '####.............####,,,,,,####.............####',
      '####.............####,,,,,,####.............####',
      '####.............####,,,,,,####.....############',
      '############.....####,,,,,,####.....############',
      '############..aaaaaaaaaaaaaaaaaaaa..############',
      '############..aaaaaaaaaaaaaaaaaaaa..############',
      '############..aaaaaaaaaaaaaaaaaaaa..############',
      '##############aaaaaaaaaaaaaaaaaaaa##############',
      '##############aaaaaaaaaaaaaaaaaaaa##############',
      '##############aaaaaaaaaaaaaaaaaaaa##############',
      '##############aaaaaaaaaaaaaaaaaaaa##############',
      '##############aaaaaaaaaaaaaaaaaaaa##############',
      '################################################',
      '################################################',
      '################################################',
      '################################################',
    ];
    const WL = 0, SN = 1, PV = 2, SA = 3, SB = 4, CR = 5, ICE = 6, SPA = 7, SPD_ = 8;
    const CHM = { '#': WL, '.': SN, ',': PV, A: SA, B: SB, c: CR, '~': ICE, a: SPA, d: SPD_ };
    const MAP = new Uint8Array(MW * MH); SBMAP.forEach((row, y) => { for (let x = 0; x < MW; x++) MAP[y * MW + x] = CHM[row[x]] != null ? CHM[row[x]] : WL; });
    const ZW = new Uint8Array(MW * MH);
    const tAt = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? WL : MAP[y * MW + x];
    const BLKT = t => t === WL || t === CR || t === ICE, OPQT = t => t === WL || t === CR;
    const SITE = {}; [['A', SA], ['B', SB]].forEach(([n, t]) => { let sx = 0, sy = 0, k = 0; const cells = []; for (let i = 0; i < MW * MH; i++) if (MAP[i] === t) { sx += i % MW; sy += (i / MW) | 0; k++; cells.push(i); } SITE[n] = { x: (sx / k + 0.5) * T, y: (sy / k + 0.5) * T, cells, t }; });
    const siteAt = (x, y) => { const t = tAt(Math.floor(x / T), Math.floor(y / T)); return t === SA ? 'A' : t === SB ? 'B' : null; };
    const SPAWNS = { a: [], d: [] }; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const t = tAt(x, y); if (t === SPA && y >= 55 && y <= 60 && x >= 15 && x <= 32 && x % 3 === 0 && y % 2 === 0) SPAWNS.a.push([x * T + 6, y * T + 6]); if (t === SPD_ && y >= 2 && y <= 6 && x >= 19 && x <= 28 && x % 2 === 0 && y % 2 === 0) SPAWNS.d.push([x * T + 6, y * T + 6]); }
    /* bot knowledge: attack routes (waypoints in tiles, the last one is the staging spot outside the site), defender holds, smoke spots */
    const ROUTES = { A: [[[8, 47], [6, 34], [6, 23]], [[24, 46], [23, 34], [12, 31], [6, 23]], [[24, 46], [23, 34], [23, 26], [23, 20], [17, 16]]], B: [[[38, 48], [40, 34], [40, 23]], [[24, 46], [23, 34], [35, 27], [40, 23]], [[24, 46], [23, 34], [23, 26], [23, 20], [30, 12]]] };
    const HOLDS = { A: [[6, 11], [13, 10], [14, 19], [9, 16], [4, 9]], B: [[41, 11], [35, 11], [43, 17], [37, 16], [44, 9]], M: [[23, 15], [26, 13], [20, 14]] };
    const SMK = { atk: { A: [[14, 16], [11, 8]], B: [[31, 13], [36, 8]] }, def: { A: [[6, 22], [16, 16]], B: [[40, 22], [30, 13]] } };
    /* guns: index 0-1 sidearms (slot 1), 2-5 primaries (slot 0) */
    const GUNS = [
      { n: 'PIP', cost: 0, dmg: 26, rof: 6.5, mag: 12, res: 36, rl: 1.4, base: 0.028, mv: 0.11, bl: 0.02, rng: 300, pel: 1, spd: 1, len: 3, sl: 1 },
      { n: 'BOLT', cost: 500, dmg: 54, rof: 2.6, mag: 7, res: 21, rl: 1.8, base: 0.018, mv: 0.13, bl: 0.05, rng: 330, pel: 1, spd: 1, len: 4, sl: 1 },
      { n: 'HORNET', cost: 1600, dmg: 21, rof: 13, mag: 25, res: 75, rl: 2.1, base: 0.05, mv: 0.035, bl: 0.008, rng: 260, pel: 1, spd: 1, len: 5, sl: 0 },
      { n: 'BRAWLER', cost: 1800, dmg: 15, rof: 1.5, mag: 6, res: 18, rl: 2.3, base: 0.19, mv: 0.03, bl: 0, rng: 135, pel: 8, spd: 0.97, len: 6, sl: 0 },
      { n: 'LANCER', cost: 2900, dmg: 38, rof: 9.2, mag: 25, res: 75, rl: 2.3, base: 0.011, mv: 0.16, bl: 0.014, rng: 400, pel: 1, spd: 0.94, len: 7, sl: 0 },
      { n: 'LONGBOW', cost: 4500, dmg: 150, rof: 0.75, mag: 5, res: 10, rl: 3.3, base: 0.002, mv: 0.32, bl: 0.07, rng: 720, pel: 1, spd: 0.86, len: 9, sl: 0 },
    ];
    const SHIELDS = [{ n: 'LIGHT SHIELD', cost: 400, v: 25 }, { n: 'HEAVY SHIELD', cost: 1000, v: 50 }];
    /* agents */
    const AG = [
      { n: 'FLINT', role: 'DUELIST', acc: '#ffcf4a', hair: '#ff7a2e', hd: 'spike', blurb: 'FAST ENTRY. DASH IN, PATCH UP.',
        q: { n: 'DASH', cost: 150, max: 2, rng: 0, d: 'BURST OF SPEED' }, e: { n: 'PATCH', free: 1, rng: 0, d: 'HEAL 45 OVER TIME' }, x: { n: 'OVERDRIVE', rng: 0, d: 'FASTER, FIRES FASTER, KILLS HEAL' } },
      { n: 'HAZE', role: 'CONTROLLER', acc: '#a77cff', hair: '#5a3c9a', hd: 'hood', blurb: 'BLOCKS SIGHT WITH FOG.',
        q: { n: 'STING', cost: 200, max: 1, rng: 190, d: 'BURNING POOL' }, e: { n: 'FOG', free: 2, rng: 260, d: 'SMOKE THAT BLOCKS SIGHT' }, x: { n: 'FOG WALL', rng: 230, d: 'A LINE OF SMOKE' } },
      { n: 'ROOK', role: 'SENTINEL', acc: '#6fd36a', hair: '#8a96a6', hd: 'helm', blurb: 'LOCKS DOWN A SITE.',
        q: { n: 'BARRIER', cost: 300, max: 1, rng: 0, d: 'ICE WALL FOR 9S' }, e: { n: 'TRIPWIRE', free: 1, rng: 120, d: 'REVEALS + SLOWS' }, x: { n: 'RALLY', rng: 0, d: 'HEALS NEARBY ALLIES' } },
      { n: 'LUMEN', role: 'INITIATOR', acc: '#fff07a', hair: '#f4f0e8', hd: 'visor', blurb: 'BLINDS AND REVEALS.',
        q: { n: 'FLARE', cost: 250, max: 2, rng: 170, d: 'BLINDS ENEMIES' }, e: { n: 'PULSE', free: 1, rng: 240, d: 'REVEALS AN AREA' }, x: { n: 'BEACON', rng: 0, d: 'REVEALS EVERY ENEMY' } },
      { n: 'TALON', role: 'INITIATOR', acc: '#5aa8ff', hair: '#2d4a7a', hd: 'beret', blurb: 'FRAGS AND CONCUSSES.',
        q: { n: 'FRAG', cost: 200, max: 1, rng: 180, d: 'EXPLOSIVE GRENADE' }, e: { n: 'CONCUSS', free: 1, rng: 170, d: 'SLOWS + SHAKES AIM' }, x: { n: 'BARRAGE', rng: 240, d: 'FIVE BLASTS IN A LINE' } },
    ];
    const ULT = 6;
    const BOTN = ['MOSS', 'JUNIPER', 'KOBE', 'ARLO', 'NOVA', 'PIKE', 'WREN', 'DAX', 'ROWAN', 'SAGE', 'OTIS', 'MAVE', 'TULLY', 'QUILL', 'BRIX', 'LUX'];
    const DIFF = [{ n: 'EASY', re: 0.55, err: 0.2, hp: 1 }, { n: 'NORMAL', re: 0.36, err: 0.11, hp: 1 }, { n: 'HARD', re: 0.22, err: 0.06, hp: 1 }];
    const cv = (w, h) => { const o = document.createElement('canvas'); o.width = Math.max(1, w); o.height = Math.max(1, h); return [o, o.getContext('2d')]; };
    const hyp = (x, y) => Math.sqrt(x * x + y * y);
    const angD = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
    /* ---------- art ---------- */
    let ATL = null;
    function atlas() {
      if (ATL) return ATL; const [o, c] = cv(14 * T, T), R = mulberry(4242);
      const P = (i, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(i * T + x, y, w, h); };
      const snow = i => { P(i, 0, 0, T, T, '#dfe9f2'); for (let k = 0; k < 9; k++) { const x = (R() * T) | 0, y = (R() * T) | 0; P(i, x, y, 1, 1, R() < 0.5 ? '#c4d3e2' : '#f6fbff'); } if (R() < 0.7) P(i, (R() * 10) | 0, (R() * 10) | 0, 2, 1, '#cbd8e6'); };
      snow(0); snow(1); P(1, 3, 7, 1, 1, '#a8bccf'); P(1, 4, 8, 2, 1, '#a8bccf'); P(1, 8, 3, 1, 1, '#a8bccf');
      const pave = (i, a, b, l) => { P(i, 0, 0, T, T, a); for (let r = 0; r < 2; r++) { P(i, 0, r * 6 + 5, T, 1, b); const off = r ? 2 : 8; P(i, off, r * 6, 1, 5, b); } P(i, 1, 1, 3, 1, l); P(i, 7, 7, 2, 1, l); for (let k = 0; k < 4; k++) P(i, (R() * T) | 0, (R() * T) | 0, 1, 1, '#f2f6fa'); };
      pave(2, '#9aa6b6', '#7c8698', '#b6c0ce'); pave(3, '#9aa6b6', '#7c8698', '#b6c0ce'); P(3, 4, 2, 2, 2, '#e8eef6'); P(3, 9, 9, 1, 1, '#e8eef6');
      const deck = (i, a, b, s) => { P(i, 0, 0, T, T, a); P(i, 0, 0, T, 1, b); P(i, 0, 0, 1, T, b); P(i, 2, 2, 1, 1, s); P(i, 9, 2, 1, 1, s); P(i, 2, 9, 1, 1, s); P(i, 9, 9, 1, 1, s); for (let y = 4; y < 8; y += 2) P(i, 3, y, 6, 1, b); };
      deck(4, '#6e7f8f', '#57677a', '#a6b4c2'); deck(5, '#7a7686', '#625e70', '#b4aec2');
      P(6, 0, 0, T, T, '#9fd4ee'); P(6, 1, 2, 4, 1, '#d6f0ff'); P(6, 7, 6, 3, 1, '#d6f0ff'); P(6, 3, 9, 2, 1, '#d6f0ff'); P(6, 9, 1, 1, 1, '#ffffff'); P(6, 5, 4, 1, 3, '#86c0dc');
      const sp = (i, a, b) => { P(i, 0, 0, T, T, a); for (let k = 0; k < 3; k++) P(i, (R() * 10) | 0, (R() * 10) | 0, 2, 2, b); P(i, 0, 11, T, 1, b); };
      sp(7, '#a9b4a6', '#949f91'); sp(8, '#a6a9ba', '#9194a6');
      P(9, 0, 0, T, T, '#323b4f'); for (let r = 0; r < 3; r++) { P(9, 0, r * 4 + 3, T, 1, '#283044'); P(9, (r * 5) % T, r * 4, 1, 3, '#283044'); } P(9, 2, 1, 3, 1, '#3e485e'); P(9, 7, 5, 3, 1, '#3e485e'); P(9, 4, 9, 2, 1, '#3e485e');
      P(10, 0, 0, T, T, '#dfe9f2'); P(10, 1, 1, 10, 10, '#4c3420'); P(10, 1, 1, 10, 6, '#b37b45'); P(10, 1, 1, 10, 1, '#d79c62'); P(10, 2, 3, 8, 1, '#8c5e33'); P(10, 2, 5, 8, 1, '#8c5e33'); P(10, 1, 7, 10, 3, '#7a4f2b'); P(10, 3, 8, 6, 1, '#5e3c20'); P(10, 2, 1, 2, 1, '#f6fbff'); P(10, 7, 1, 3, 1, '#f6fbff');
      P(11, 0, 0, T, 5, '#46506a'); P(11, 0, 0, T, 1, '#5d6884'); for (let x = 0; x < T; x += 4) P(11, x, 1, 1, 4, '#3a4258'); P(11, 0, 5, T, 2, 'rgba(40,52,72,.35)');
      P(12, 0, 0, T, T, '#2e3646'); P(12, 0, 0, T, T, '#36405a'); P(12, 0, 0, T, 1, '#56627e');
      P(13, 0, 0, T, T, '#cfe3f0'); P(13, 0, 0, T, 2, '#b4ccdc');
      ATL = o; return o;
    }
    const SPR = new Map();
    function agSprite(ag, rel, dir) {
      const key = ag * 64 + rel * 32 + dir; let o = SPR.get(key); if (o) return o; const S = 15, [cv0, c] = cv(S, S), A = AG[ag];
      const shirt = rel === 0 ? '#36c9b4' : rel === 1 ? '#e0484f' : '#9aa0aa', shirt2 = rel === 0 ? '#22947f' : rel === 1 ? '#a8303a' : '#6e7480';
      const ang = dir / 16 * TAU, ca = Math.cos(ang), sa = Math.sin(ang), grid = [];
      for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
        const dx = px - 7, dy = py - 7, u = dx * ca + dy * sa, v = -dx * sa + dy * ca; let col = null;
        const sh = (u / 2.5) * (u / 2.5) + (v / 4.7) * (v / 4.7); if (sh <= 1) col = sh > 0.6 ? shirt2 : shirt;
        if (u > 0.2 && u < 4.4 && Math.abs(v - 1.6) < 0.95) col = u > 3.5 ? '#f0c8a0' : A.acc;
        if (u > 0.2 && u < 3.3 && Math.abs(v + 1.9) < 0.85) col = u > 2.5 ? '#f0c8a0' : A.acc;
        const hr = A.hd === 'hood' ? 3.1 : 2.7, hd2 = (u - 0.3) * (u - 0.3) + v * v;
        if (hd2 <= hr * hr) { col = A.hair; if (A.hd === 'helm' && u > 1.4) col = '#2a3040'; if (A.hd === 'visor' && u > 1.2 && Math.abs(v) < 2) col = '#ffe04a'; if (A.hd === 'beret' && u < -0.6) col = '#1c2c48'; if (A.hd === 'hood' && hd2 < 2.2 && u > 0.4) col = '#2a1c48'; if (A.hd === 'spike' && hd2 > 4.6) col = (px + py) % 2 ? '#ffb02e' : A.hair; }
        grid.push(col);
      }
      for (let i = 0; i < S * S; i++) if (grid[i]) { c.fillStyle = grid[i]; c.fillRect(i % S, (i / S) | 0, 1, 1); }
      c.fillStyle = '#0b0f18'; for (let i = 0; i < S * S; i++) { if (grid[i]) continue; const x = i % S, y = (i / S) | 0, n = (xx, yy) => xx >= 0 && yy >= 0 && xx < S && yy < S && grid[yy * S + xx]; if (n(x - 1, y) || n(x + 1, y) || n(x, y - 1) || n(x, y + 1)) c.fillRect(x, y, 1, 1); }
      if (SPR.size > 400) SPR.clear(); SPR.set(key, cv0); return cv0;
    }
    function portrait(ag, sc) { return agSprite(ag, 0, 12); }
    /* ---------- state ---------- */
    let P = [], me = null, RS = null, CH = null, Z = [], FX = [], PJ = [], FEED = [], DN = [], BAN = null, net = null, nextZ = 1, evq = [], M = null, picks = null, pickT = 0, overD = null, self = null;
    let camX = 0, camY = 0, shakeT = 0, hurtFlash = 0, blindT = 0, visSet = new Set(), visT = 0, flake = [];
    const G = { scr: 'title', t: 0, s: 2, bw: 1, bh: 1, buf: null, bc: null, ov: null, oc: null, menu: [], cache: new Map(), keys: new Set(), mouse: null, mdown: false, lastMouse: false, mv: null, am: null, ab: null, buy: false, toast: null, inp: { mx: 0, my: 0, aim: false, aa: 0, fire: false, use: false }, sel: 0, titleBg: null, mini: null, lastHp: 100, cvs: null, useHeld: false };
    const isHost = () => !net || net.host;
    const pById = id => P.find(p => p.id === id);
    const atkTeam = () => M ? (M.rn < HALF ? 0 : 1) : 0;
    const sideOf = p => p.team === atkTeam() ? 'atk' : 'def';
    const curG = p => (p.slot === 0 && p.pri >= 0) ? p.pri : p.sec;
    const rel = (p, viewer) => !viewer ? 0 : p.team === viewer.team ? 0 : 1;
    const say = s => { BAN = { s, t: 0, d: 2.6 }; };
    function toast(s) { G.toast = { s, t: 2.2 }; }
    function mkP(id, name, team, ag, bot, pid) { return { id, name, team, ag, bot, pid, x: 0, y: 0, a: 0, hp: 100, ar: 0, alive: true, cr: 800, pri: -1, sec: 0, slot: 1, mag: GUNS.map(g => g.mag), res: GUNS.map(g => g.res), q: 0, e: 0, ult: 0, k: 0, dth: 0, fireCd: 0, bloom: 0, rlT: 0, healT: 0, buffT: 0, slowT: 0, stunT: 0, flashT: 0, revT: 0, dash: null, use: false, moving: false, nx: null, ny: null, plantT: 0, bought: [], ai: {} }; }
    /* ---------- map queries ---------- */
    const smokeAt = (x, y) => { for (const z of Z) if (z.k === 'smoke' && z.on) { const dx = x - z.x, dy = y - z.y; if (dx * dx + dy * dy < z.r * z.r) return true; } return false; };
    const opq = (x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return true; const i = ty * MW + tx; return OPQT(MAP[i]) || ZW[i] === 1; };
    function los(x0, y0, x1, y1, smk) { const dx = x1 - x0, dy = y1 - y0, L = hyp(dx, dy), n = Math.ceil(L / 4); for (let i = 1; i < n; i++) { const x = x0 + dx * i / n, y = y0 + dy * i / n; if (opq(x, y)) return false; if (smk !== false && smokeAt(x, y)) return false; } return true; }
    function blockedFor(p, x, y) {
      const tx = Math.floor(x / T), ty = Math.floor(y / T); if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return true; const i = ty * MW + tx, t = MAP[i];
      if (BLKT(t) || ZW[i]) return true; if (RS && RS.ph === 'buy' && p) { const own = sideOf(p) === 'atk' ? SPA : SPD_; if (t !== own) return true; } return false;
    }
    function moveE(p, dx, dy) { const r = 3.5; const tryX = p.x + dx; if (!blockedFor(p, tryX + Math.sign(dx) * r, p.y - r) && !blockedFor(p, tryX + Math.sign(dx) * r, p.y + r)) p.x = tryX; const tryY = p.y + dy; if (!blockedFor(p, p.x - r, tryY + Math.sign(dy) * r) && !blockedFor(p, p.x + r, tryY + Math.sign(dy) * r)) p.y = tryY; }
    function rayDist(x, y, a, rng) { const ca = Math.cos(a), sa = Math.sin(a); for (let d = 3; d < rng; d += 3) if (opq(x + ca * d, y + sa * d)) return d; return rng; }
    /* ---------- flow fields for bots ---------- */
    const FIELDS = new Map();
    function field(tx, ty) {
      tx = clamp(tx | 0, 0, MW - 1); ty = clamp(ty | 0, 0, MH - 1); const key = ty * MW + tx; let f = FIELDS.get(key); if (f) return f;
      f = new Int16Array(MW * MH).fill(32000); const q = new Int32Array(MW * MH); let h = 0, tl = 0; f[key] = 0; q[tl++] = key;
      while (h < tl) { const c = q[h++], x = c % MW, y = (c / MW) | 0, d = f[c] + 1; for (let k = 0; k < 4; k++) { const nx = x + (k === 0 ? 1 : k === 1 ? -1 : 0), ny = y + (k === 2 ? 1 : k === 3 ? -1 : 0); if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue; const ni = ny * MW + nx; if (f[ni] <= d || BLKT(MAP[ni])) continue; f[ni] = d; q[tl++] = ni; } }
      if (FIELDS.size > 90) FIELDS.clear(); FIELDS.set(key, f); return f;
    }
    function nearOpen(tx, ty) { for (let r = 0; r < 6; r++) for (let y = ty - r; y <= ty + r; y++) for (let x = tx - r; x <= tx + r; x++) if (!BLKT(tAt(x, y)) && !ZW[y * MW + x]) return [x, y]; return [tx, ty]; }
    function steer(p, gx, gy) {
      const f = field(Math.floor(gx / T), Math.floor(gy / T)), tx = Math.floor(p.x / T), ty = Math.floor(p.y / T), here = f[ty * MW + tx];
      if (here === 0 || hyp(gx - p.x, gy - p.y) < 10) return [gx - p.x, gy - p.y];
      let best = here, bx = tx, by = ty;
      for (let k = 0; k < 8; k++) { const ox = [1, -1, 0, 0, 1, 1, -1, -1][k], oy = [0, 0, 1, -1, 1, -1, 1, -1][k], nx = tx + ox, ny = ty + oy; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue; if (ox && oy && (BLKT(tAt(tx + ox, ty)) || BLKT(tAt(tx, ty + oy)))) continue; const v = f[ny * MW + nx] + (ox && oy ? 0.4 : 0); if (v < best && !ZW[ny * MW + nx]) { best = v; bx = nx; by = ny; } }
      if (bx === tx && by === ty) return [gx - p.x, gy - p.y];
      return [(bx + 0.5) * T - p.x, (by + 0.5) * T - p.y];
    }
    /* ---------- events (host makes them, every phone plays them) ---------- */
    function ev(e) { applyEv(e, true); if (net && net.host) evq.push(e); }
    function applyEv(e, local) {
      if (!Array.isArray(e)) return; const k = e[0];
      if (k === 't') { if (!local && me && e[5] === me.id) return; FX.push({ k: 't', x: e[1], y: e[2], x2: e[3], y2: e[4], t: 0, own: e[5] }); const d = me ? hyp(e[1] - me.x, e[2] - me.y) : 0; if (d < 360) sfx(e[6] === 5 ? 140 : e[6] === 3 ? 180 : 260 + (e[6] | 0) * 20, 0.04, 0.03 * (1 - d / 400), 'square'); }
      else if (k === 'pj') PJ.push({ k: e[1], x0: e[2], y0: e[3], x1: e[4], y1: e[5], d: e[6], t: 0, team: e[7] });
      else if (k === 'z') { if (Z.some(z => z.id === e[1])) return; const z = { id: e[1], k: e[2], x: e[3], y: e[4], r: e[5], life: e[6], team: e[7], ex: e[8], on: true, t: 0 }; Z.push(z); if (z.k === 'wall' && Array.isArray(z.ex)) z.ex.forEach(i => ZW[i] = 1); if (z.k === 'smoke') sfx(200, 0.25, 0.04, 'triangle'); }
      else if (k === 'zx') { const z = Z.find(q => q.id === e[1]); if (z) removeZ(z); }
      else if (k === 'bm') { FX.push({ k: 'bm', x: e[1], y: e[2], r: e[3], t: 0 }); for (let i = 0; i < 14; i++) { const a = Math.random() * TAU, v = 30 + Math.random() * 80; FX.push({ k: 'p', x: e[1], y: e[2], vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.35 + Math.random() * 0.35, c: pick(['#ffd060', '#ff8030', '#fff4c0', '#6a6a78']) }); } if (me && hyp(e[1] - me.x, e[2] - me.y) < 200) { shakeT = Math.max(shakeT, 0.3); sfx(80, 0.3, 0.07, 'sawtooth'); } }
      else if (k === 'fl') { FX.push({ k: 'fl', x: e[1], y: e[2], t: 0 }); const v = viewer(); if (v && v.alive && v.team !== e[3]) { const d = hyp(v.x - e[1], v.y - e[2]); if (d < 210 && los(e[1], e[2], v.x, v.y, false)) { blindT = Math.max(blindT, 2.2 * (1 - d / 300)); sfx(1400, 0.35, 0.05, 'sine'); } } }
      else if (k === 'kf') { const a = pById(e[1]), b = pById(e[2]); FEED.push({ a: a ? a.name : '?', b: b ? b.name : '?', ta: a ? a.team : -1, tb: b ? b.team : -1, g: e[3], t: 0 }); if (FEED.length > 4) FEED.shift(); if (me && e[1] === me.id && e[2] !== me.id) { sfx(880, 0.08, 0.05, 'square'); setTimeout(() => sfx(1320, 0.08, 0.05, 'square'), 70); } }
      else if (k === 'dm') { DN.push({ x: e[1], y: e[2], s: String(e[3]), t: 0 }); }
      else if (k === 'ms') say(String(e[1]).slice(0, 40));
      else if (k === 'pl') { say('CHARGE PLANTED ON ' + e[3]); sfx(520, 0.3, 0.06, 'square'); }
      else if (k === 'df') { say('CHARGE DEFUSED'); sfx(700, 0.4, 0.06, 'triangle'); }
      else if (k === 're') { const v = viewer(); const won = v && v.team === e[1]; BAN = { s: won ? 'ROUND WON' : 'ROUND LOST', sub: String(e[2] || ''), t: 0, d: 3.6, big: true, good: won }; JING(won ? 'win' : 'over'); }
      else if (k === 'rs') { if (!local) clientRoundStart(e); }
      else if (k === 'sw') { say('SIDES SWAPPED'); }
    }
    function removeZ(z) { if (z.k === 'wall' && Array.isArray(z.ex)) z.ex.forEach(i => ZW[i] = 0); Z = Z.filter(q => q !== z); }
    const viewer = () => (me && me.alive) ? me : (spect() || me);
    function spect() { if (!me) return null; return P.find(p => p.alive && p.team === me.team && !p.bot) || P.find(p => p.alive && p.team === me.team) || null; }
    /* ---------- match flow (host) ---------- */
    function newMatch(roster, diff, myPid) {
      P = roster.map(r => { const p = mkP(r[0], r[2], r[3], r[4], !!r[5], r[1]); return p; });
      me = P.find(p => p.pid === myPid) || null;
      M = { diff: clamp(diff | 0, 0, 2), rn: 0, sc: [0, 0], streak: [0, 0], over: false };
      Z = []; ZW.fill(0); FX = []; PJ = []; FEED = []; DN = []; G.scr = 'match'; self.state = 'run'; G.buy = false; overD = null;
      if (isHost()) startRound();
    }
    function startRound() {
      const at = atkTeam(); Z.forEach(z => { if (z.k === 'wall') z.ex.forEach(i => ZW[i] = 0); }); Z = []; PJ = [];
      if (M.rn === HALF) { for (const p of P) { p.cr = 800; p.pri = -1; p.sec = 0; p.ar = 0; p.q = 0; p.slot = 1; } ev(['sw']); }
      const sa = shuf(SPAWNS.a.slice()), sd = shuf(SPAWNS.d.slice()); let ia = 0, id = 0;
      for (const p of P) {
        const s = p.team === at ? sa[ia++ % sa.length] : sd[id++ % sd.length];
        if (!p.alive || M.rn === 0 || M.rn === HALF) { p.pri = -1; p.sec = 0; p.ar = 0; }
        p.nx = s[0]; p.ny = s[1]; p.ignP = G.t + 0.7;
        p.alive = true; p.hp = 100; p.x = s[0]; p.y = s[1]; p.a = p.team === at ? -Math.PI / 2 : Math.PI / 2; p.e = AG[p.ag].e.free; p.healT = p.buffT = p.slowT = p.stunT = p.flashT = p.revT = 0; p.dash = null; p.use = false; p.plantT = 0; p.bought = []; p.rlT = 0; p.bloom = 0;
        p.mag = GUNS.map(g => g.mag); p.res = GUNS.map(g => g.res); p.slot = p.pri >= 0 ? 0 : 1; p.ai = {};
      }
      const atk = P.filter(p => p.team === at); const car = pick(atk);
      CH = { x: car.x, y: car.y, car: car.id, pl: false, pT: 0, dT: 0, dk: 0, site: null, timer: 0 };
      RS = { ph: 'buy', t: 15, rn: M.rn };
      planRound();
      for (const p of P) if (p.bot) botBuy(p);
      ev(['rs', M.rn, P.map(p => [p.id, Math.round(p.x), Math.round(p.y)])]); clientRoundStart(null);
      say('ROUND ' + (M.rn + 1) + (M.rn === WIN * 2 - 2 ? ' - MATCH POINT' : ''));
    }
    function clientRoundStart(e) {
      if (e && Array.isArray(e[2])) { if (M) M.rn = e[1] | 0; for (const r of e[2]) { const p = pById(r[0]); if (p) { p.x = p.nx = r[1]; p.y = p.ny = r[2]; p.alive = true; } } Z.forEach(z => { if (z.k === 'wall') z.ex.forEach(i => ZW[i] = 0); }); Z = []; PJ = []; }
      if (me) { me.mag = GUNS.map(g => g.mag); me.res = GUNS.map(g => g.res); me.rlT = 0; me.bloom = 0; me.dash = null; me.slot = me.pri >= 0 ? 0 : 1; }
      blindT = 0; G.buy = false; DN = []; if (me && me.alive) { G.buy = false; }
      JING('start');
    }
    function endRound(win, why) {
      if (RS.ph === 'end') return; RS.ph = 'end'; RS.t = 4.2; M.sc[win]++; const lose = 1 - win;
      M.streak[win] = 0; M.streak[lose]++;
      for (const p of P) { p.cr = Math.min(9000, p.cr + (p.team === win ? 3000 : 1900 + 500 * Math.min(2, M.streak[lose] - 1))); p.ult = Math.min(ULT, p.ult + 1); p.use = false; }
      ev(['re', win, why]);
    }
    function nextRound() {
      M.rn++;
      if (M.sc[0] >= WIN || M.sc[1] >= WIN) { const w = M.sc[0] >= WIN ? 0 : 1; finishMatch(w); return; }
      startRound();
    }
    function finishMatch(w) { overD = { win: w, sc: M.sc.slice(), t: 0 }; M.over = true; if (net && net.host) NET.bcast({ k: 'over', n: net.n, win: w, sc: M.sc }); onOver(w); }
    function onOver(w) { if (me) { if (me.team === w) SV.w++; else SV.l++; save(); } JING(me && me.team === w ? 'win' : 'over'); G.buy = false; }
    /* ---------- combat (host) ---------- */
    function hurt(p, dmg, src, gi) {
      if (!p.alive || dmg <= 0) return; if (src && src.team === p.team && src !== p) return;
      const ab = Math.min(p.ar, dmg * 0.66); p.ar -= ab; p.hp -= dmg - ab; ev(['dm', Math.round(p.x), Math.round(p.y - 8), Math.round(dmg), p.id]);
      if (p.bot && src && src !== p) { p.ai.hitBy = src.id; p.ai.hitT = 1.5; }
      if (p.hp <= 0) kill(p, src, gi);
    }
    function kill(p, src, gi) {
      p.alive = false; p.hp = 0; p.use = false; p.dth++; p.pri = -1; p.sec = 0; p.ar = 0;
      if (src && src !== p) { src.k++; src.cr = Math.min(9000, src.cr + 200); src.ult = Math.min(ULT, src.ult + 1); if (src.buffT > 0) src.hp = Math.min(100, src.hp + 40); }
      ev(['kf', src ? src.id : p.id, p.id, gi == null ? -1 : gi]);
      if (CH && CH.car === p.id) { CH.car = 0; CH.x = p.x; CH.y = p.y; ev(['ms', 'CHARGE DROPPED']); }
      if (net && net.host && p.pid && p.pid !== 'h') NET.to(p.pid, { k: 'dead', n: net.n, by: src ? src.name : '' });
    }
    function hitscan(p, x, y, a, gi) {
      const g = GUNS[gi], wd = rayDist(x, y, a, g.rng), ca = Math.cos(a), sa = Math.sin(a); let best = null, bt = wd;
      for (const q of P) { if (!q.alive || q.team === p.team) continue; const ox = q.x - x, oy = q.y - y, t = ox * ca + oy * sa; if (t < 0 || t > bt) continue; const px = ox - ca * t, py = oy - sa * t; if (px * px + py * py < 5.2 * 5.2) { bt = t; best = q; } }
      if (best) { let dmg = g.dmg; if (gi === 3 && bt > 60) dmg *= 0.55; if (gi === 0 && bt > 200) dmg *= 0.8; hurt(best, dmg, p, gi); }
      return bt;
    }
    function hostFire(p, x, y, A, gi) { let L = 0; for (const a of A) { L = hitscan(p, x, y, a, gi); ev(['t', Math.round(x), Math.round(y), Math.round(x + Math.cos(a) * L), Math.round(y + Math.sin(a) * L), p.id, gi]); } }
    function spreadOf(p, g) { const mv = p.moving ? g.mv : 0; return (g.base + mv + p.bloom) * (p.stunT > 0 ? 2.2 : 1) * (p.buffT > 0 ? 0.6 : 1); }
    function tryFire(p) {
      if (!p.alive || p.rlT > 0 || p.fireCd > 0 || (RS && RS.ph === 'buy') || p.use) return false; const gi = curG(p), g = GUNS[gi];
      if (p.mag[gi] <= 0) { reload(p); return false; }
      p.mag[gi]--; p.fireCd = 1 / (g.rof * (p.buffT > 0 ? 1.25 : 1)); const sp = spreadOf(p, g), A = [];
      for (let k = 0; k < g.pel; k++) A.push(p.a + (Math.random() - 0.5) * 2 * sp + (g.pel > 1 ? (k / (g.pel - 1) - 0.5) * 0.18 : 0));
      p.bloom = Math.min(0.22, p.bloom + g.bl);
      const mx = p.x + Math.cos(p.a) * 6, my = p.y + Math.sin(p.a) * 6;
      if (isHost()) hostFire(p, mx, my, A, gi);
      else { NET.send({ k: 'f', n: net.n, x: Math.round(mx), y: Math.round(my), A: A.map(a => Math.round(a * 1000) / 1000), g: gi }); for (const a of A) { const L = rayDist(mx, my, a, g.rng); FX.push({ k: 't', x: mx, y: my, x2: mx + Math.cos(a) * L, y2: my + Math.sin(a) * L, t: 0, own: p.id }); } sfx(gi === 5 ? 140 : gi === 3 ? 180 : 260 + gi * 20, 0.04, 0.03, 'square'); }
      if (p === me) { shakeT = Math.max(shakeT, gi === 5 ? 0.18 : 0.05); FX.push({ k: 'mz', x: mx, y: my, t: 0 }); }
      if (p.mag[gi] === 0) reload(p);
      return true;
    }
    function reload(p) { const gi = curG(p), g = GUNS[gi]; if (p.rlT > 0 || p.mag[gi] >= g.mag || p.res[gi] <= 0) return; p.rlT = g.rl; if (p === me) sfx(300, 0.05, 0.03, 'square'); }
    /* ---------- abilities ---------- */
    function canCast(p, s) { if (!p.alive || !RS || RS.ph === 'end') return false; if (s === 'q') return p.q > 0; if (s === 'e') return p.e > 0; return p.ult >= ULT; }
    function abRng(p, s) { return AG[p.ag][s].rng; }
    function clampTarget(p, s, tx, ty) { const r = abRng(p, s); if (!r) return [p.x, p.y]; let dx = tx - p.x, dy = ty - p.y, L = hyp(dx, dy); if (L > r) { dx *= r / L; dy *= r / L; L = r; } const a = Math.atan2(dy, dx), d = Math.min(L, rayDist(p.x, p.y, a, L + 1) - 4); return [p.x + Math.cos(a) * Math.max(0, d), p.y + Math.sin(a) * Math.max(0, d)]; }
    /* run on the phone that controls the player: movement abilities + sending */
    function castLocal(p, s, tx, ty) {
      if (!canCast(p, s)) return false; if (RS.ph === 'buy' && !(AG[p.ag].n === 'HAZE' || AG[p.ag].n === 'ROOK')) { if (p === me) toast('WAIT FOR THE ROUND TO START'); return false; }
      const A = AG[p.ag];
      if (A.n === 'FLINT' && s === 'q') { const I = G.inp; let a = p.a; if (p === me && (I.mx || I.my)) a = Math.atan2(I.my, I.mx); p.dash = { t: 0.16, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420 }; FX.push({ k: 'dsh', x: p.x, y: p.y, t: 0 }); }
      const [x, y] = clampTarget(p, s, tx, ty);
      if (isHost()) castHost(p, s, x, y); else { NET.send({ k: 'c', n: net.n, s, x: Math.round(x), y: Math.round(y), a: Math.round(p.a * 1000) / 1000 }); if (s === 'q') p.q--; else if (s === 'e') p.e--; else p.ult = 0; }
      if (p === me) sfx(600, 0.06, 0.04, 'triangle');
      return true;
    }
    function addZ(k, x, y, r, life, team, ex, own) { const z = { id: nextZ++, k, x: Math.round(x), y: Math.round(y), r, life, team, ex: ex || 0 }; ev(['z', z.id, k, z.x, z.y, r, life, team, ex || 0]); const zz = Z.find(q => q.id === z.id); if (zz) zz.own = own; return zz; }
    const TIMERS = [];
    const later = (t, fn) => TIMERS.push({ t, fn });
    function throwPj(kind, p, x, y, dur, fn) { ev(['pj', kind, Math.round(p.x), Math.round(p.y), Math.round(x), Math.round(y), dur, p.team]); later(dur, fn); }
    function castHost(p, s, x, y) {
      if (!canCast(p, s)) return; const A = AG[p.ag], n = A.n; if (s === 'q') p.q--; else if (s === 'e') p.e--; else p.ult = 0;
      if (n === 'FLINT') { if (s === 'e') p.healT = 2.5; if (s === 'x') { p.buffT = 10; ev(['ms', p.name + ': OVERDRIVE']); } }
      else if (n === 'HAZE') {
        if (s === 'e') throwPj('smk', p, x, y, 0.45, () => addZ('smoke', x, y, 30, 15, p.team));
        if (s === 'q') throwPj('mol', p, x, y, 0.55, () => addZ('molly', x, y, 28, 5.5, p.team, 0, p.id));
        if (s === 'x') { const a = Math.atan2(y - p.y, x - p.x); for (let k = 0; k < 6; k++) { const d = 40 + k * 34, sx = p.x + Math.cos(a) * d, sy = p.y + Math.sin(a) * d; if (rayDist(p.x, p.y, a, d + 2) < d) break; later(0.1 + k * 0.08, () => addZ('smoke', sx, sy, 24, 13, p.team)); } }
      }
      else if (n === 'ROOK') {
        if (s === 'q') { const a = p.a, cx = p.x + Math.cos(a) * 22, cy = p.y + Math.sin(a) * 22, px = -Math.sin(a), py = Math.cos(a), cells = [];
          for (let k = -2; k <= 2; k++) { const tx = Math.floor((cx + px * k * T) / T), ty = Math.floor((cy + py * k * T) / T), i = ty * MW + tx; if (tx < 0 || ty < 0 || tx >= MW || ty >= MH || BLKT(MAP[i]) || cells.includes(i)) continue; if (P.some(q => q.alive && Math.floor(q.x / T) === tx && Math.floor(q.y / T) === ty)) continue; cells.push(i); }
          if (cells.length) addZ('wall', cx, cy, 0, 9, p.team, cells); }
        if (s === 'e') { const tx = Math.floor(x / T), ty = Math.floor(y / T), [ox, oy] = nearOpen(tx, ty); const span = (dx, dy) => { let a = 0, b = 0; while (a < 6 && !BLKT(tAt(ox - dx * (a + 1), oy - dy * (a + 1)))) a++; while (b < 6 && !BLKT(tAt(ox + dx * (b + 1), oy + dy * (b + 1)))) b++; return [a, b]; };
          const h = span(1, 0), v = span(0, 1), useH = h[0] + h[1] <= v[0] + v[1]; const [a2, b2] = useH ? h : v, dx = useH ? 1 : 0, dy = useH ? 0 : 1;
          addZ('trip', (ox + 0.5) * T, (oy + 0.5) * T, 0, 999, p.team, [Math.round((ox - dx * a2 + 0.5) * T - dx * 5), Math.round((oy - dy * a2 + 0.5) * T - dy * 5), Math.round((ox + dx * b2 + 0.5) * T + dx * 5), Math.round((oy + dy * b2 + 0.5) * T + dy * 5)]); }
        if (s === 'x') { for (const q of P) if (q.alive && q.team === p.team && hyp(q.x - p.x, q.y - p.y) < 170) { q.hp = Math.min(100, q.hp + 60); q.ar = Math.min(50, q.ar + 25); } ev(['ms', p.name + ': RALLY']); ev(['bm', Math.round(p.x), Math.round(p.y), 0]); }
      }
      else if (n === 'LUMEN') {
        if (s === 'q') throwPj('fla', p, x, y, 0.4, () => { ev(['fl', Math.round(x), Math.round(y), p.team]); for (const q of P) if (q.alive && q.team !== p.team) { const d = hyp(q.x - x, q.y - y); if (d < 210 && los(x, y, q.x, q.y, false)) q.flashT = Math.max(q.flashT, 2.2 * (1 - d / 300)); } });
        if (s === 'e') throwPj('pul', p, x, y, 0.5, () => { ev(['bm', Math.round(x), Math.round(y), -1]); for (const q of P) if (q.alive && q.team !== p.team && hyp(q.x - x, q.y - y) < 120) q.revT = Math.max(q.revT, 3.5); });
        if (s === 'x') { for (const q of P) if (q.alive && q.team !== p.team) q.revT = Math.max(q.revT, 6); ev(['ms', p.name + ': BEACON - ENEMIES REVEALED']); }
      }
      else if (n === 'TALON') {
        if (s === 'q') throwPj('frg', p, x, y, 0.5, () => later(0.55, () => boom(x, y, 46, 85, p)));
        if (s === 'e') throwPj('con', p, x, y, 0.45, () => later(0.35, () => { ev(['bm', Math.round(x), Math.round(y), -2]); for (const q of P) if (q.alive && q.team !== p.team && hyp(q.x - x, q.y - y) < 66 && los(x, y, q.x, q.y, false)) q.stunT = Math.max(q.stunT, 2.6); }));
        if (s === 'x') { const a = Math.atan2(y - p.y, x - p.x); for (let k = 0; k < 5; k++) { const d = 60 + k * 36, bx = p.x + Math.cos(a) * d, by = p.y + Math.sin(a) * d; if (opq(bx, by)) break; later(0.5 + k * 0.18, () => boom(bx, by, 38, 70, p)); } ev(['ms', p.name + ': BARRAGE']); }
      }
    }
    function boom(x, y, R, dmg, src) { ev(['bm', Math.round(x), Math.round(y), R]); for (const q of P) { if (!q.alive || q.team === src.team) continue; const d = hyp(q.x - x, q.y - y); if (d < R && los(x, y, q.x, q.y, false)) hurt(q, dmg * (1 - d / R * 0.6), src, -2); } }
    /* ---------- buying ---------- */
    function buy(p, i) {
      if (!RS || RS.ph !== 'buy' || !p.alive) return 'NOT NOW';
      if (i < GUNS.length) { const g = GUNS[i]; if (i === 0) return 'FREE'; const slot = g.sl; const owned = slot === 0 ? p.pri : p.sec; if (owned === i) return 'OWNED'; const refund = p.bought.includes(owned) ? GUNS[owned].cost : 0; if (p.cr + refund < g.cost) return 'NOT ENOUGH CREDITS'; p.cr += refund; p.cr -= g.cost; p.bought = p.bought.filter(b => b !== owned); p.bought.push(i); if (slot === 0) { p.pri = i; p.slot = 0; } else { p.sec = i; if (p.pri < 0) p.slot = 1; } p.mag[i] = g.mag; p.res[i] = g.res; return 'OK'; }
      if (i === 10 || i === 11) { const s = SHIELDS[i - 10]; if (p.ar >= s.v) return 'OWNED'; if (p.cr < s.cost) return 'NOT ENOUGH CREDITS'; p.cr -= s.cost; p.ar = s.v; return 'OK'; }
      if (i === 20) { const q = AG[p.ag].q; if (p.q >= q.max) return 'FULL'; if (p.cr < q.cost) return 'NOT ENOUGH CREDITS'; p.cr -= q.cost; p.q++; return 'OK'; }
      return 'NO';
    }
    function botBuy(p) {
      const c = p.cr, firstRound = M.rn === 0 || M.rn === HALF, q = AG[p.ag].q;
      if (firstRound) { if (Math.random() < 0.5) buy(p, 10); while (p.q < q.max && p.cr >= q.cost + 0) if (buy(p, 20) !== 'OK') break; if (p.cr >= 500 && Math.random() < 0.4) buy(p, 1); return; }
      if (p.pri >= 0) { if (p.ar < 50 && p.cr >= 1000) buy(p, 11); else if (p.ar < 25 && p.cr >= 400) buy(p, 10); }
      else if (c >= 3900) { buy(p, (AG[p.ag].role === 'SENTINEL' && c >= 5600 && Math.random() < 0.45) ? 5 : 4); buy(p, p.cr >= 1000 ? 11 : 10); }
      else if (c >= 3300) { buy(p, 4); buy(p, 10); }
      else if (c >= 2200 && Math.random() < 0.6) { buy(p, Math.random() < 0.7 ? 2 : 3); buy(p, 10); }
      else if (c >= 1300 && Math.random() < 0.5) buy(p, 1);
      while (p.q < q.max && p.cr >= q.cost + 1500) if (buy(p, 20) !== 'OK') break;
    }
    /* ---------- bots ---------- */
    let PLAN = null;
    function planRound() {
      const site = Math.random() < 0.5 ? 'A' : 'B', at = atkTeam(); PLAN = { site, staged: 0, exec: false, firstStage: -1, alert: null, holds: {} };
      const atk = P.filter(p => p.team === at && p.bot), def = P.filter(p => p.team !== at && p.bot);
      atk.forEach((p, i) => { const R = ROUTES[site]; p.ai.route = R[i === atk.length - 1 && atk.length > 2 ? (i + 1) % R.length : i % R.length].slice(); p.ai.wp = 0; });
      const hs = shuf(['A', 'A', 'B', 'B', 'M']); def.forEach((p, i) => { const k = hs[i % hs.length], h = pick(HOLDS[k]); p.ai.hold = [h[0], h[1]]; p.ai.zone = k; });
      if (me && me.team === at && P.some(p => p.bot && p.team === at)) later(1.2, () => { if (!net) say('TEAM PLAN: HIT ' + site); else ev(['ms', 'BOT PLAN: HIT ' + site]); });
    }
    function spotNear(cx, cy, rad) { for (let k = 0; k < 30; k++) { const x = Math.floor(cx / T) + ((Math.random() * (rad * 2 + 1)) | 0) - rad, y = Math.floor(cy / T) + ((Math.random() * (rad * 2 + 1)) | 0) - rad; if (!BLKT(tAt(x, y))) return [(x + 0.5) * T, (y + 0.5) * T]; } return [cx, cy]; }
    function siteSpot(s) { const c = pick(SITE[s].cells); return [(c % MW + 0.5) * T, (((c / MW) | 0) + 0.5) * T]; }
    function botTick(p, dt) {
      const D = DIFF[M.diff], ai = p.ai, side = sideOf(p); if (!p.alive) return;
      p.fireCd -= dt; ai.scanT = (ai.scanT || 0) - dt; ai.hitT = (ai.hitT || 0) - dt;
      if (ai.scanT <= 0) {
        ai.scanT = 0.15; let best = null, bd = 1e9;
        for (const q of P) { if (!q.alive || q.team === p.team) continue; const d = hyp(q.x - p.x, q.y - p.y); if (d > VR) continue; const vis = los(p.x, p.y, q.x, q.y); if (!vis && !(q.revT > 0 && d < 260)) continue; const sc = d - (ai.tgt === q.id ? 60 : 0) - (ai.hitBy === q.id && ai.hitT > 0 ? 80 : 0); if (sc < bd) { bd = sc; best = q; } ai.knowT = 0; if (vis) noteEnemy(p, q); }
        if (best && best.id !== ai.tgt) { ai.tgt = best.id; ai.react = D.re * (0.75 + Math.random() * 0.6) + (p.flashT > 0 ? 1 : 0); ai.onT = 0; }
        if (!best) { if (ai.tgt) { const q = pById(ai.tgt); if (q && q.alive) { ai.lastX = q.x; ai.lastY = q.y; ai.lastT = 2.5; } } ai.tgt = 0; }
      }
      const tgt = ai.tgt ? pById(ai.tgt) : null; let shooting = false;
      if (tgt && tgt.alive && p.flashT <= 0) {
        ai.react -= dt; ai.onT += dt; const want = Math.atan2(tgt.y - p.y, tgt.x - p.x);
        if (ai.react <= 0) {
          const err = D.err * (1.4 - Math.min(1, ai.onT / 1.2) * 0.8) * (tgt.moving ? 1.3 : 1); p.a = want + (Math.sin(G.t * 7 + p.id * 3) * 0.6 + (Math.random() - 0.5)) * err; shooting = true;
          const gi = curG(p), d = hyp(tgt.x - p.x, tgt.y - p.y);
          if (d < GUNS[gi].rng * 0.95 && los(p.x, p.y, tgt.x, tgt.y, false)) { const tap = gi === 4 && d > 200 && p.bloom > 0.03; if (!tap) tryFire(p); }
        } else p.a += angD(p.a, want) * Math.min(1, dt * 8);
        botAbility(p, tgt);
      }
      if (p.rlT <= 0 && !shooting && p.mag[curG(p)] < GUNS[curG(p)].mag * 0.4) reload(p);
      if (p.pri >= 0 && p.slot === 1) p.slot = 0; if (p.pri >= 0 && p.mag[p.pri] <= 0 && p.res[p.pri] <= 0) p.slot = 1;
      /* goal */
      let gx = p.x, gy = p.y, run = true; p.use = false;
      if (RS.ph === 'buy') { run = false; if (!ai.buyAb && Math.random() < 0.02) { ai.buyAb = 1; botPre(p); } }
      else if (side === 'atk') {
        if (!CH.pl && CH.car === 0 && nearestAtkToCharge() === p) { gx = CH.x; gy = CH.y; }
        else if (CH.pl) { if (!ai.post) { ai.post = spotNear(CH.x, CH.y, 4); } [gx, gy] = ai.post; if (hyp(gx - p.x, gy - p.y) < 8) run = false; }
        else if (PLAN.exec || RS.t < 35) {
          if (CH.car === p.id) { if (!ai.plant || siteAt(ai.plant[0], ai.plant[1]) !== PLAN.site) ai.plant = siteSpot(PLAN.site); [gx, gy] = ai.plant; if (siteAt(p.x, p.y) === PLAN.site && (hyp(gx - p.x, gy - p.y) < 10 || (!tgt && siteAt(p.x, p.y)))) { if (!tgt || hyp(tgt.x - p.x, tgt.y - p.y) > 200) { p.use = true; run = false; } } }
          else { if (!ai.sitePos) ai.sitePos = siteSpot(PLAN.site); [gx, gy] = ai.sitePos; if (hyp(gx - p.x, gy - p.y) < 8) { ai.sitePos = siteSpot(PLAN.site); } }
          if (!ai.execAb) { ai.execAb = 1; botExec(p); }
        } else {
          const r = ai.route || ROUTES[PLAN.site][0]; const w = r[Math.min(ai.wp || 0, r.length - 1)]; gx = (w[0] + 0.5) * T; gy = (w[1] + 0.5) * T;
          if (hyp(gx - p.x, gy - p.y) < 14) { if ((ai.wp || 0) < r.length - 1) ai.wp = (ai.wp || 0) + 1; else { run = false; if (!ai.staged) { ai.staged = 1; PLAN.staged++; if (PLAN.firstStage < 0) PLAN.firstStage = RS.t; } } }
          const bots = P.filter(q => q.bot && q.alive && q.team === p.team).length; if (PLAN.staged >= Math.max(1, Math.ceil(bots * 0.6)) || (PLAN.firstStage > 0 && PLAN.firstStage - RS.t > 7)) PLAN.exec = true;
        }
      } else {
        if (CH.pl) { gx = CH.x; gy = CH.y; const d = hyp(CH.x - p.x, CH.y - p.y); if (d < 13) { run = false; const seen = tgt && los(p.x, p.y, tgt.x, tgt.y); if (!seen) { ai.clear = (ai.clear || 0) + dt; if (ai.clear > 0.8 || CH.timer < 8) p.use = true; } else ai.clear = 0; } }
        else if (PLAN.alert && ai.zone !== PLAN.alert && !ai.stay) { if (!ai.rot) ai.rot = siteSpot(PLAN.alert); [gx, gy] = ai.rot; if (hyp(gx - p.x, gy - p.y) < 10) ai.rot = siteSpot(PLAN.alert); }
        else if (ai.hold) { gx = (ai.hold[0] + 0.5) * T; gy = (ai.hold[1] + 0.5) * T; if (hyp(gx - p.x, gy - p.y) < 6) { run = false; if (!tgt) { const look = ai.zone === 'M' ? Math.PI / 2 : Math.atan2(SITE[ai.zone].y + 200 - p.y, (ai.zone === 'A' ? 6 : 40) * T - p.x); p.a += angD(p.a, ai.look != null ? ai.look : look) * Math.min(1, dt * 3); if (Math.random() < 0.01) ai.look = look + (Math.random() - 0.5) * 1.6; } } }
      }
      if (!tgt && ai.lastT > 0 && side === 'def' && !CH.pl) { ai.lastT -= dt; }
      /* move */
      const g = GUNS[curG(p)], stopToShoot = shooting && (curG(p) !== 2 && curG(p) !== 3); let mx = 0, my = 0;
      if (run && !p.use && !(stopToShoot && ai.react <= 0)) { const [sx, sy] = steer(p, gx, gy), L = hyp(sx, sy); if (L > 1.5) { mx = sx / L; my = sy / L; } }
      if (shooting && !stopToShoot) { const s2 = Math.sin(G.t * 3 + p.id) > 0 ? 1 : -1; mx += -Math.sin(p.a) * 0.5 * s2; my += Math.cos(p.a) * 0.5 * s2; }
      for (const z of Z) if (z.k === 'molly' && z.team !== p.team && hyp(p.x - z.x, p.y - z.y) < z.r + 4) { const L = hyp(p.x - z.x, p.y - z.y) || 1; mx += (p.x - z.x) / L * 1.5; my += (p.y - z.y) / L * 1.5; }
      for (const q of P) if (q !== p && q.alive && q.team === p.team) { const dx = p.x - q.x, dy = p.y - q.y, d = hyp(dx, dy); if (d < 10 && d > 0.1) { mx += dx / d * 0.4; my += dy / d * 0.4; } }
      const L = hyp(mx, my); if (L > 1) { mx /= L; my /= L; }
      if (!tgt && L > 0.2) { const want = Math.atan2(my, mx); p.a += angD(p.a, want) * Math.min(1, dt * 6); }
      applyMove(p, mx, my, dt, g);
      if (L > 0.2) { const d = hyp(p.x - (ai.sx || 0), p.y - (ai.sy || 0)); ai.stT = (ai.stT || 0) + dt; if (ai.stT > 1.6) { if (d < 6) { ai.stuck = 0.6; ai.sdir = Math.random() * TAU; } ai.stT = 0; ai.sx = p.x; ai.sy = p.y; } }
      if (ai.stuck > 0) { ai.stuck -= dt; moveE(p, Math.cos(ai.sdir) * SPD * dt, Math.sin(ai.sdir) * SPD * dt); }
    }
    function nearestAtkToCharge() { let b = null, bd = 1e9; for (const q of P) if (q.alive && q.bot && q.team === atkTeam()) { const d = hyp(q.x - CH.x, q.y - CH.y); if (d < bd) { bd = d; b = q; } } const h = P.find(q => q.alive && !q.bot && q.team === atkTeam() && hyp(q.x - CH.x, q.y - CH.y) < bd * 0.6); return h ? null : b; }
    function noteEnemy(p, q) { if (sideOf(p) !== 'def' || !PLAN || PLAN.alert) return; for (const s of ['A', 'B']) if (hyp(q.x - SITE[s].x, q.y - SITE[s].y) < 11 * T) { PLAN.alert = s; const z = P.filter(b => b.bot && b.alive && b.team === p.team && b.ai.zone === s); if (!z.length) { } P.filter(b => b.bot && b.alive && b.team === p.team && b.ai.zone !== s).forEach((b, i) => { if (i === 0 && Math.random() < 0.5) b.ai.stay = 1; }); } }
    function botPre(p) { const n = AG[p.ag].n; if (n === 'ROOK' && p.e > 0 && sideOf(p) === 'def' && p.ai.zone && p.ai.zone !== 'M') { const s = SMK.def[p.ai.zone][0]; castLocal(p, 'e', (s[0] + 0.5) * T, (s[1] + 0.5) * T); } }
    function botExec(p) {
      const n = AG[p.ag].n, s = PLAN.site;
      if (n === 'HAZE' && p.e > 0) { SMK.atk[s].forEach((w, i) => later(i * 0.6, () => { if (p.alive && p.e > 0) { p.a = Math.atan2((w[1] + 0.5) * T - p.y, (w[0] + 0.5) * T - p.x); castLocal(p, 'e', (w[0] + 0.5) * T, (w[1] + 0.5) * T); } })); }
      if (n === 'LUMEN' && p.q > 0) later(1.5, () => { if (p.alive) castLocal(p, 'q', SITE[s].x, SITE[s].y); });
      if (n === 'LUMEN' && p.e > 0) later(0.3, () => { if (p.alive) castLocal(p, 'e', SITE[s].x, SITE[s].y); });
      if (n === 'FLINT' && p.ult >= ULT) castLocal(p, 'x', p.x, p.y);
      if (n === 'LUMEN' && p.ult >= ULT) castLocal(p, 'x', p.x, p.y);
      if (n === 'HAZE' && p.ult >= ULT) later(1, () => { if (p.alive) castLocal(p, 'x', SITE[s].x, SITE[s].y); });
    }
    function botAbility(p, tgt) {
      const ai = p.ai; ai.abT = (ai.abT || 0); if (G.t < ai.abT) return; ai.abT = G.t + 1.5 + Math.random() * 2; const n = AG[p.ag].n, d = hyp(tgt.x - p.x, tgt.y - p.y);
      if (n === 'TALON' && p.q > 0 && d > 50 && d < 180 && Math.random() < 0.5) castLocal(p, 'q', tgt.x, tgt.y);
      else if (n === 'TALON' && p.e > 0 && d < 170 && Math.random() < 0.4) castLocal(p, 'e', tgt.x, tgt.y);
      else if (n === 'TALON' && p.ult >= ULT && d < 230) castLocal(p, 'x', tgt.x, tgt.y);
      else if (n === 'HAZE' && p.q > 0 && d < 190 && Math.random() < 0.4) castLocal(p, 'q', tgt.x, tgt.y);
      else if (n === 'LUMEN' && p.q > 0 && d > 70 && Math.random() < 0.35) castLocal(p, 'q', (p.x + tgt.x) / 2, (p.y + tgt.y) / 2);
      else if (n === 'FLINT' && p.e > 0 && p.hp < 55) castLocal(p, 'e', p.x, p.y);
      else if (n === 'ROOK' && p.q > 0 && d < 120 && sideOf(p) === 'def') castLocal(p, 'q', tgt.x, tgt.y);
      else if (n === 'ROOK' && p.ult >= ULT && P.filter(q => q.alive && q.team === p.team && q.hp < 60 && hyp(q.x - p.x, q.y - p.y) < 170).length >= 2) castLocal(p, 'x', p.x, p.y);
      else if (n === 'FLINT' && p.ult >= ULT) castLocal(p, 'x', p.x, p.y);
      else if (n === 'LUMEN' && p.ult >= ULT && CH.pl) castLocal(p, 'x', p.x, p.y);
    }
    /* ---------- per-player physics (every phone runs it for the player it controls; host runs bots) ---------- */
    function applyMove(p, mx, my, dt, g) {
      let sp = SPD * g.spd * (p.buffT > 0 ? 1.25 : 1) * (p.slowT > 0 || p.stunT > 0 ? 0.55 : 1);
      if (p.use) { mx = my = 0; }
      if (p.dash) { p.dash.t -= dt; moveE(p, p.dash.vx * dt, p.dash.vy * dt); if (p.dash.t <= 0) p.dash = null; p.moving = true; return; }
      if (mx || my) { moveE(p, mx * sp * dt, my * sp * dt); p.moving = hyp(mx, my) > 0.35; } else p.moving = false;
    }
    function gunTick(p, dt) {
      p.fireCd -= p.bot ? 0 : dt; p.bloom = Math.max(0, p.bloom - dt * (p.fireCd > -0.1 ? 0.18 : 0.6));
      if (p.rlT > 0) { p.rlT -= dt; if (p.rlT <= 0) { const gi = curG(p), g = GUNS[gi], need = g.mag - p.mag[gi], take = Math.min(need, p.res[gi]); p.mag[gi] += take; p.res[gi] -= take; } }
    }
    function statusTick(p, dt) {
      if (p.healT > 0) { p.healT -= dt; p.hp = Math.min(100, p.hp + 18 * dt); }
      p.buffT = Math.max(0, p.buffT - dt); p.slowT = Math.max(0, p.slowT - dt); p.stunT = Math.max(0, p.stunT - dt); p.flashT = Math.max(0, p.flashT - dt); p.revT = Math.max(0, p.revT - dt);
    }
    /* ---------- host tick ---------- */
    function hostTick(dt) {
      for (let i = TIMERS.length - 1; i >= 0; i--) { TIMERS[i].t -= dt; if (TIMERS[i].t <= 0) { const f = TIMERS.splice(i, 1)[0]; try { f.fn(); } catch (e) { console.error(e); } } }
      if (M.over) return;
      RS.t -= dt;
      for (const p of P) { if (!p.alive) continue; statusTick(p, dt); if (p.bot) { gunTick(p, dt); botTick(p, dt); } else if (p !== me) follow(p, dt); }
      for (const z of Z.slice()) { z.life -= dt; z.t += dt;
        if (z.k === 'molly') for (const q of P) if (q.alive && q.team !== z.team && hyp(q.x - z.x, q.y - z.y) < z.r) hurtTick(q, 30 * dt, pById(z.own));
        if (z.k === 'trip') { const [x1, y1, x2, y2] = z.ex; for (const q of P) { if (!q.alive || q.team === z.team) continue; const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1, u = clamp(((q.x - x1) * dx + (q.y - y1) * dy) / L2, 0, 1), d = hyp(q.x - (x1 + dx * u), q.y - (y1 + dy * u)); if (d < 4.5) { q.revT = Math.max(q.revT, 4); q.slowT = Math.max(q.slowT, 3); ev(['ms', 'TRIPWIRE: ' + q.name + ' SPOTTED']); z.life = 0; break; } } }
        if (z.life <= 0) ev(['zx', z.id]); }
      /* charge */
      const at = atkTeam();
      if (RS.ph !== 'end') {
        if (!CH.pl && CH.car === 0) for (const q of P) if (q.alive && q.team === at && hyp(q.x - CH.x, q.y - CH.y) < 11) { CH.car = q.id; if (q === me) toast('YOU PICKED UP THE CHARGE'); break; }
        const car = CH.car ? pById(CH.car) : null; if (car && car.alive) { CH.x = car.x; CH.y = car.y; }
        if (!CH.pl && car && car.alive && RS.ph === 'live') { const s = siteAt(car.x, car.y); if (car.use && s && !car.moving) { CH.pT += dt; if (CH.pT >= 4) { CH.pl = true; CH.site = s; CH.car = 0; CH.timer = 40; RS.ph = 'plant'; RS.t = 40; car.ult = Math.min(ULT, car.ult + 1); for (const q of P) if (q.team === at) q.cr = Math.min(9000, q.cr + 300); ev(['pl', Math.round(CH.x), Math.round(CH.y), s]); } } else CH.pT = 0; }
        if (CH.pl) { let any = false; for (const q of P) if (q.alive && q.team !== at && q.use && !q.moving && hyp(q.x - CH.x, q.y - CH.y) < 16) { any = true; CH.dT += dt; if (CH.dT >= 3.5) CH.dk = 3.5; if (CH.dT >= 7) { q.ult = Math.min(ULT, q.ult + 1); ev(['df']); endRound(1 - at, 'CHARGE DEFUSED'); } break; } if (!any) CH.dT = CH.dk; }
      }
      if (RS.ph === 'buy' && RS.t <= 0) { RS.ph = 'live'; RS.t = 100; ev(['ms', 'GO']); }
      else if (RS.ph === 'live' || RS.ph === 'plant') {
        const atkA = P.filter(p => p.alive && p.team === at).length, defA = P.filter(p => p.alive && p.team !== at).length;
        if (RS.ph === 'live') { if (!atkA) endRound(1 - at, 'ATTACKERS ELIMINATED'); else if (!defA) endRound(at, 'DEFENDERS ELIMINATED'); else if (RS.t <= 0) endRound(1 - at, 'TIME RAN OUT'); }
        else { CH.timer = RS.t; if (!defA) endRound(at, 'DEFENDERS ELIMINATED'); else if (RS.t <= 0) { ev(['bm', Math.round(CH.x), Math.round(CH.y), 140]); for (const q of P) if (q.alive && hyp(q.x - CH.x, q.y - CH.y) < 140) kill(q, null, -3); endRound(at, 'CHARGE DETONATED'); } }
      } else if (RS.ph === 'end' && RS.t <= 0) nextRound();
      if (net) {
        net.snapT -= dt; net.evT -= dt;
        if (net.snapT <= 0) { net.snapT = 1 / 15; NET.bcast(snap(), true); }
        if (net.evT <= 0 && evq.length) { net.evT = 0.08; NET.bcast({ k: 'E', n: net.n, l: evq.splice(0, 80) }); }
      }
    }
    function hurtTick(q, d, src) { q._acc = (q._acc || 0) + d; if (q._acc >= 6) { const v = q._acc; q._acc = 0; hurt(q, v, src, -4); } }
    const PH = ['buy', 'live', 'plant', 'end'];
    function snap() {
      return { k: 'S', n: net.n, P: P.map(p => [p.id, Math.round(p.x), Math.round(p.y), Math.round(p.a * 100), Math.ceil(p.hp), Math.ceil(p.ar), (p.alive ? 1 : 0) | (p.revT > 0 ? 2 : 0) | (p.buffT > 0 ? 4 : 0) | (p.slowT > 0 ? 8 : 0) | (p.stunT > 0 ? 16 : 0) | (p.use ? 32 : 0) | (p.healT > 0 ? 64 : 0) | (p.moving ? 128 : 0) | (p.flashT > 0 ? 256 : 0), p.pri, p.sec, p.cr, p.q, p.e, p.ult, curG(p)]),
        R: [PH.indexOf(RS.ph), Math.round(RS.t * 10), M.sc[0], M.sc[1], M.rn], C: [Math.round(CH.x), Math.round(CH.y), CH.car, CH.pl ? 1 : 0, Math.round(CH.pT * 10), Math.round(CH.dT * 10), CH.site === 'B' ? 1 : 0] };
    }
    function follow(p, dt) { if (p.nx == null) return; const dx = p.nx - p.x, dy = p.ny - p.y; if (dx * dx + dy * dy > 90 * 90) { p.x = p.nx; p.y = p.ny; } else { const f = Math.min(1, dt * 14); p.x += dx * f; p.y += dy * f; } }
    /* ---------- networking ---------- */
    function hostMsg(from, d) {
      const fin = v => typeof v === 'number' && isFinite(v);
      if (d.k === 'pk') { if (!picks) return; const a = d.ag | 0; if (a >= 0 && a < AG.length) { picks[from] = a; NET.bcast({ k: 'pks', n: net.n, P: picks }); } return; }
      const p = P.find(q => q.pid === from); if (!p || !RS) return;
      if (d.k === 'p') { if (!Array.isArray(d.s) || !p.alive || G.t < (p.ignP || 0)) return; const s = d.s; if (!fin(s[0]) || !fin(s[1])) return; p.nx = clamp(s[0], 4, MW * T - 4); p.ny = clamp(s[1], 4, MH * T - 4); if (p.x == null) { p.x = p.nx; p.y = p.ny; } p.a = fin(s[2]) ? s[2] : p.a; p.use = !!(s[3] & 1); p.moving = !!(s[3] & 2); p.slot = s[4] ? 1 : 0; }
      else if (d.k === 'f') { if (!p.alive || !Array.isArray(d.A) || RS.ph === 'buy') return; const gi = d.g | 0; if (gi !== p.pri && gi !== p.sec) return; const g = GUNS[gi], now = G.t; p.fw = (p.fw || []).filter(t => now - t < 1); if (p.fw.length > g.rof * 1.4 + 1) return; p.fw.push(now); let x = fin(d.x) ? d.x : p.x, y = fin(d.y) ? d.y : p.y; if (hyp(x - p.x, y - p.y) > 40) { x = p.x; y = p.y; } hostFire(p, x, y, d.A.slice(0, 8).filter(fin), gi); }
      else if (d.k === 'c') { if (!fin(d.x) || !fin(d.y)) return; if (fin(d.a)) p.a = d.a; const s = d.s === 'q' || d.s === 'e' || d.s === 'x' ? d.s : null; if (!s) return; const [x, y] = clampTarget(p, s, d.x, d.y); castHost(p, s, x, y); }
      else if (d.k === 'b') { const r = buy(p, d.i | 0); if (r !== 'OK') NET.to(from, { k: 'nb', n: net.n, why: r }); }
    }
    function clientMsg(d) {
      if (d.k === 'pks') { picks = d.P || {}; return; }
      if (d.k === 'go') { goMatch(d); return; }
      if (!M) return;
      if (d.k === 'S') {
        if (Array.isArray(d.R)) { if (!RS) RS = { ph: 'buy', t: 0, rn: 0 }; RS.ph = PH[d.R[0]] || 'live'; RS.t = d.R[1] / 10; M.sc[0] = d.R[2]; M.sc[1] = d.R[3]; M.rn = d.R[4]; }
        if (Array.isArray(d.C)) { if (!CH) CH = {}; CH.x = d.C[0]; CH.y = d.C[1]; CH.car = d.C[2]; CH.pl = !!d.C[3]; CH.pT = d.C[4] / 10; CH.dT = d.C[5] / 10; CH.site = d.C[6] ? 'B' : 'A'; }
        if (Array.isArray(d.P)) for (const e of d.P) { const p = pById(e[0]); if (!p) continue; const f = e[6] | 0;
          p.hp = e[4]; p.ar = e[5]; p.revT = f & 2 ? 0.3 : 0; p.buffT = f & 4 ? 0.3 : 0; p.slowT = f & 8 ? 0.3 : 0; p.stunT = f & 16 ? 0.3 : 0; p.healT = f & 64 ? 0.3 : 0; p.cr = e[9]; p.q = e[10]; p.e = e[11]; p.ult = e[12];
          if (p === me) { if (e[7] !== me.pri && e[7] >= 0) { me.mag[e[7]] = GUNS[e[7]].mag; me.res[e[7]] = GUNS[e[7]].res; if (me.pri < 0) me.slot = 0; } if (e[8] !== me.sec) { me.mag[e[8]] = GUNS[e[8]].mag; me.res[e[8]] = GUNS[e[8]].res; } me.pri = e[7]; me.sec = e[8]; if (me.pri < 0) me.slot = 1; if (f & 256) blindT = Math.max(blindT, 0.2); const al = !!(f & 1); if (!al && me.alive) { me.alive = false; } else if (al && !me.alive) me.alive = true; continue; }
          p.nx = e[1]; p.ny = e[2]; p.a = e[3] / 100; p.alive = !!(f & 1); p.use = !!(f & 32); p.moving = !!(f & 128); p.pri = e[7]; p.sec = e[8]; p.gcur = e[13]; }
      } else if (d.k === 'E' && Array.isArray(d.l)) d.l.forEach(e => applyEv(e, false));
      else if (d.k === 'nb') toast(String(d.why || 'NO').slice(0, 24));
      else if (d.k === 'over') { overD = { win: d.win | 0, sc: Array.isArray(d.sc) ? d.sc : [0, 0], t: 0 }; M.over = true; onOver(d.win | 0); }
      else if (d.k === 'dead') { if (me) me.alive = false; }
    }
    function begin(data, myPid) {
      net = { host: myPid === 'h', me: myPid, n: data.n, snapT: 0, sendT: 0, evT: 0, list: data.list, mode: data.mode | 0, diff: data.diff | 0 }; window.__mpGame = self;
      picks = {}; pickT = 15; G.scr = 'pick'; G.buy = false; overD = null; M = null; P = []; me = null; self.state = 'run';
      picks[myPid] = SV.ag; if (!net.host) NET.send({ k: 'pk', n: net.n, ag: SV.ag }); else NET.bcast({ k: 'pks', n: net.n, P: picks });
    }
    function hostGo() {
      const list = net.list, mode = net.mode, used = [[], []], ro = []; let id = 1;
      const humans = list.map((e, i) => { let team = mode ? i % 2 : (i < 5 ? 0 : 1); return { pid: e[0], name: e[1], team }; });
      for (const h of humans) { let a = picks[h.pid] != null ? picks[h.pid] : 0; if (used[h.team].includes(a)) a = [0, 1, 2, 3, 4].find(k => !used[h.team].includes(k)); used[h.team].push(a); ro.push([id++, h.pid, h.name, h.team, a, 0]); }
      const names = shuf(BOTN.slice()); let ni = 0;
      for (let t = 0; t < 2; t++) while (ro.filter(r => r[3] === t).length < 5) { const a = [0, 1, 2, 3, 4].find(k => !used[t].includes(k)); used[t].push(a); ro.push([id++, null, names[ni++ % names.length], t, a, 1]); }
      const d = { k: 'go', n: net.n, ro, diff: net.diff }; NET.bcast(d); goMatch(d);
    }
    function goMatch(d) { picks = null; newMatch(d.ro, d.diff, net ? net.me : 'solo'); }
    function stop() { net = null; if (window.__mpGame === self) window.__mpGame = null; toTitle(); }
    function toTitle() { G.scr = 'title'; M = null; P = []; me = null; RS = null; CH = null; Z = []; ZW.fill(0); FX = []; PJ = []; TIMERS.length = 0; overD = null; picks = null; G.buy = false; G.mv = G.am = G.ab = null; self.state = 'ready'; }
    function soloStart() {
      const ag = SV.ag, names = shuf(BOTN.slice()), ro = [[1, 'solo', 'YOU', 0, ag, 0]]; let id = 2, ni = 0;
      [0, 1, 2, 3, 4].filter(a => a !== ag).forEach(a => ro.push([id++, null, names[ni++], 0, a, 1]));
      shuf([0, 1, 2, 3, 4]).forEach(a => ro.push([id++, null, names[ni++], 1, a, 1]));
      net = null; newMatch(ro, SV.diff, 'solo');
    }
    /* ---------- local player ---------- */
    function localTick(dt) {
      if (!me) return; const p = me;
      if (!p.alive) { G.buy = false; return; }
      gunTick(p, dt); if (!isHost()) statusTick(p, dt);
      const I = G.inp, g = GUNS[curG(p)];
      p.use = I.use && canUse(); applyMove(p, p.use ? 0 : I.mx, p.use ? 0 : I.my, dt, g);
      if (I.aim) p.a = I.aa;
      if (I.assist && I.fire) { let best = null, bd = 0.28; for (const q of P) { if (!q.alive || q.team === p.team || !visSet.has(q.id)) continue; const d = hyp(q.x - p.x, q.y - p.y); if (d > g.rng) continue; const da = Math.abs(angD(p.a, Math.atan2(q.y - p.y, q.x - p.x))); if (da < bd * (60 / Math.max(60, d)) + 0.06) { bd = da; best = q; } } if (best) p.a += angD(p.a, Math.atan2(best.y - p.y, best.x - p.x)) * 0.35; }
      if (I.fire && blindT <= 0.6) tryFire(p);
      if (!isHost()) { net.sendT -= dt; if (net.sendT <= 0) { net.sendT = 0.05; NET.send({ k: 'p', n: net.n, s: [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10, Math.round(p.a * 1000) / 1000, (p.use ? 1 : 0) | (p.moving ? 2 : 0), p.slot] }, true); } }
    }
    function canUse() { if (!me || !me.alive || !RS || !CH) return false; if (sideOf(me) === 'atk') return CH.car === me.id && !CH.pl && RS.ph === 'live' && !!siteAt(me.x, me.y); return CH.pl && RS.ph === 'plant' && hyp(me.x - CH.x, me.y - CH.y) < 16; }
    function swap() { if (!me || !me.alive) return; if (me.pri < 0) { me.slot = 1; return; } me.slot = me.slot ? 0 : 1; me.rlT = 0; sfx(500, 0.04, 0.03, 'square'); }
    /* ---------- screen + input ---------- */
    function lay() {
      const S = self, s = Math.max(2, Math.round(Math.min(S.W || 390, S.H || 700) / 210)), bw = Math.ceil((S.W || 390) / s), bh = Math.ceil((S.H || 700) / s);
      G.s = s; G.px = (S.ox || 0) / s; G.py = (S.oy || 0) / s; G.pw = (S.w || 390) / s; G.ph = (S.h || 600) / s;
      if (!G.buf || G.bw !== bw || G.bh !== bh) { G.bw = bw; G.bh = bh; if (G.buf) { G.buf.width = bw; G.buf.height = bh; } if (G.ov) { G.ov.width = bw; G.ov.height = bh; } G.titleBg = null; }
    }
    function bufc() { if (!G.buf) { const [o, c] = cv(G.bw, G.bh); G.buf = o; G.bc = c; } return G.bc; }
    function ovc() { if (!G.ov) { const [o, c] = cv(G.bw, G.bh); G.ov = o; G.oc = c; } return G.oc; }
    const twid = s => { let w = 0; for (const ch of String(s).toUpperCase()) w += (ch === ' ' || !KF[ch]) ? 4 : 6; return Math.max(0, w - 1); };
    function tx(b, str, x, y, col, al, sc, sh) {
      sc = sc || 1; str = String(str).toUpperCase(); const key = str + '|' + col + '|' + sc + '|' + (sh || ''); let o = G.cache.get(key);
      if (!o) { if (G.cache.size > 600) G.cache.clear(); const [c0, c] = cv(Math.max(1, twid(str) * sc + (sh ? sc : 0)), 7 * sc + (sh ? sc : 0));
        const dr = (ox, oy, colr) => { c.fillStyle = colr; let cx = 0; for (const ch of str) { const gl = KF[ch]; if (ch === ' ' || !gl) { cx += 4; continue; } for (let i = 0; i < 35; i++) if (gl[i] === '1') c.fillRect(ox + (cx + i % 5) * sc, oy + ((i / 5) | 0) * sc, sc, sc); cx += 6; } };
        if (sh) dr(sc, sc, sh); dr(0, 0, col); o = c0; G.cache.set(key, o); }
      b.drawImage(o, Math.round(al === 'center' ? x - o.width / 2 : al === 'right' ? x - o.width : x), Math.round(y)); return o.width;
    }
    const swid = s => Math.max(0, String(s).length * 4 - 1);
    function ts(b, str, x, y, col, al, sh) {
      str = String(str).toUpperCase(); const key = '~' + str + '|' + col + '|' + (sh || ''); let o = G.cache.get(key);
      if (!o) { if (G.cache.size > 600) G.cache.clear(); const [c0, c] = cv(Math.max(1, swid(str) + (sh ? 1 : 0)), 5 + (sh ? 1 : 0));
        const dr = (ox, oy, colr) => { c.fillStyle = colr; let cx = 0; for (const ch of str) { const gl = F3[ch]; if (gl) for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (gl[r] & (4 >> k)) c.fillRect(ox + cx + k, oy + r, 1, 1); cx += 4; } };
        if (sh) dr(1, 1, sh); dr(0, 0, col); o = c0; G.cache.set(key, o); }
      b.drawImage(o, Math.round(al === 'center' ? x - o.width / 2 : al === 'right' ? x - o.width : x), Math.round(y)); return o.width;
    }
    /* tactical panels: dark slate with a teal edge and a notched corner */
    function pan(b, x, y, w, h, edge, fill) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); b.fillStyle = '#05080e'; b.fillRect(x - 1, y - 1, w + 2, h + 2); b.fillStyle = fill || '#131c28'; b.fillRect(x, y, w, h); b.fillStyle = edge || '#3ae0c8'; b.fillRect(x, y, w, 1); b.fillRect(x, y, 1, Math.min(h, 4)); b.fillRect(x + w - 4, y + h - 1, 4, 1); b.fillStyle = 'rgba(255,255,255,.04)'; b.fillRect(x + 1, y + 1, w - 2, 1); }
    function btn(b, r, label, on, col) { pan(b, r.x, r.y, r.w, r.h, on ? '#ffb84a' : col || '#3ae0c8', on ? '#3a2c14' : '#18222f'); tx(b, label, r.x + r.w / 2, r.y + Math.round(r.h / 2) - 3, on ? '#ffd890' : '#e8f4f2', 'center'); if (r.fn) G.menu.push(r); }
    const inR = (p, r) => p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h;
    const inC = (p, c, k) => hyp(p[0] - c.x, p[1] - c.y) < c.r * (k || 1.25);
    function ctl() {
      const ac = { x: G.px + G.pw - 28, y: G.py + G.ph - 44, r: 21 };
      return { ac, q: { x: ac.x - 48, y: ac.y + 12, r: 11 }, e: { x: ac.x - 42, y: ac.y - 20, r: 11 }, x: { x: ac.x - 14, y: ac.y - 44, r: 11 }, use: { x: ac.x - 34, y: ac.y - 70, r: 14 }, rld: { x: ac.x + 14, y: ac.y - 34, r: 8 }, swp: { x: G.px + 4, y: G.py + G.ph - 48, w: 62, h: 12 }, buy: { x: G.px + G.pw / 2 - 26, y: G.py + 31, w: 52, h: 13 } };
    }
    function readInput() {
      const I = G.inp, K = G.keys; let mx = 0, my = 0;
      if (K.has('KeyA') || K.has('ArrowLeft')) mx--; if (K.has('KeyD') || K.has('ArrowRight')) mx++; if (K.has('KeyW') || K.has('ArrowUp')) my--; if (K.has('KeyS') || K.has('ArrowDown')) my++;
      if (mx && my) { mx *= 0.7071; my *= 0.7071; }
      if (G.mv) { const dx = G.mv.x - G.mv.cx, dy = G.mv.y - G.mv.cy, L = hyp(dx, dy); if (L > 2) { mx = dx / Math.max(L, 16); my = dy / Math.max(L, 16); } }
      I.mx = mx; I.my = my; I.assist = false; I.use = G.useHeld || K.has('KeyF') || K.has('Space');
      if (G.am) { const c = ctl().ac, dx = G.am.x - c.x, dy = G.am.y - c.y, L = hyp(dx, dy); I.aim = L > 3; if (I.aim) I.aa = Math.atan2(dy, dx); I.fire = L > c.r * 0.5; I.assist = true; }
      else if (G.mouse && me && me.alive) { I.aim = true; I.aa = Math.atan2(G.mouse[1] - (me.y - Math.round(camY)), G.mouse[0] - (me.x - Math.round(camX))); I.fire = !!G.mdown; }
      else { I.aim = false; I.fire = false; }
    }
    function tapUI(p) { for (let i = G.menu.length - 1; i >= 0; i--) { const r = G.menu[i]; if (inR(p, r)) { sfx(660, 0.03, 0.03, 'square'); r.fn(); return true; } } return false; }
    const bpos = e => { const pp = ptrPos(G.cvs, e); return [(pp[0] + self.ox) / G.s, (pp[1] + self.oy) / G.s]; };
    function inMatchPlay() { return G.scr === 'match' && me && me.alive && !G.buy && !overD; }
    function pDown(e) {
      const p = bpos(e); G.lastMouse = e.pointerType === 'mouse';
      if (!inMatchPlay()) { tapUI(p); return; }
      if (tapUI(p)) return;
      const C = ctl();
      if (G.lastMouse) { G.mouse = p; if (e.button === 0) G.mdown = true; return; }
      for (const s of ['q', 'e', 'x']) if (inC(p, C[s])) { G.ab = { s, id: e.pointerId, x0: p[0], y0: p[1], x: p[0], y: p[1] }; return; }
      if (inC(p, C.use, 1.3)) { G.useHeld = true; G.useId = e.pointerId; return; }
      if (inC(p, C.rld, 1.4)) { reload(me); return; }
      if (hyp(p[0] - C.ac.x, p[1] - C.ac.y) < C.ac.r * 1.8 && !G.am) { G.am = { id: e.pointerId, x: p[0], y: p[1] }; return; }
      if (p[0] < G.px + G.pw * 0.6 && !G.mv) G.mv = { id: e.pointerId, cx: p[0], cy: p[1], x: p[0], y: p[1] };
    }
    function pMove(e) {
      const p = bpos(e);
      if (e.pointerType === 'mouse') { G.mouse = p; G.lastMouse = true; }
      if (G.mv && G.mv.id === e.pointerId) { G.mv.x = p[0]; G.mv.y = p[1]; const dx = p[0] - G.mv.cx, dy = p[1] - G.mv.cy, L = hyp(dx, dy); if (L > 24) { G.mv.cx = p[0] - dx / L * 24; G.mv.cy = p[1] - dy / L * 24; } }
      if (G.am && G.am.id === e.pointerId) { G.am.x = p[0]; G.am.y = p[1]; }
      if (G.ab && G.ab.id === e.pointerId) { G.ab.x = p[0]; G.ab.y = p[1]; }
    }
    function abTarget(ab) { const dx = ab.x - ab.x0, dy = ab.y - ab.y0, L = hyp(dx, dy), rng = abRng(me, ab.s) || 0; if (L < 7) { const d = Math.min(rng, 110); return [me.x + Math.cos(me.a) * d, me.y + Math.sin(me.a) * d]; } const k = Math.min(1, L / 46); return [me.x + dx / L * rng * k, me.y + dy / L * rng * k]; }
    function pUp(e) {
      if (G.mv && G.mv.id === e.pointerId) G.mv = null; if (G.am && G.am.id === e.pointerId) G.am = null; if (G.useId === e.pointerId) { G.useHeld = false; G.useId = null; }
      if (G.ab && G.ab.id === e.pointerId) { const ab = G.ab; G.ab = null; if (me && me.alive) { const dx = ab.x - ab.x0, dy = ab.y - ab.y0; if (hyp(dx, dy) >= 7 && AG[me.ag].n === 'ROOK' && ab.s === 'q') me.a = Math.atan2(dy, dx); const [x, y] = abTarget(ab); if (!castLocal(me, ab.s, x, y) && !canCast(me, ab.s)) toast(ab.s === 'q' ? 'BUY ' + AG[me.ag].q.n + ' IN THE BUY MENU' : ab.s === 'x' ? 'ULT ' + me.ult + '/' + ULT : 'NO CHARGES LEFT'); } }
      if (e.pointerType === 'mouse') G.mdown = false;
    }
    /* ---------- drawing: world ---------- */
    function vision(v, b) {
      const o = ovc(), N = 150, pts = [], ex = v.x - camX, ey = v.y - camY;
      for (let i = 0; i < N; i++) { const a = i / N * TAU, ca = Math.cos(a), sa = Math.sin(a); let d = 4; for (; d < VR; d += 3) { const x = v.x + ca * d, y = v.y + sa * d; if (opq(x, y) || smokeAt(x, y)) { d += 4; break; } } pts.push(ex + ca * d, ey + sa * d); }
      o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, G.bw, G.bh); o.fillStyle = 'rgba(8,12,26,.58)'; o.fillRect(0, 0, G.bw, G.bh);
      o.globalCompositeOperation = 'destination-out'; o.fillStyle = '#000'; o.beginPath(); o.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) o.lineTo(pts[i], pts[i + 1]); o.closePath(); o.fill();
      for (const q of P) if (q !== v && q.alive && q.team === v.team) { o.beginPath(); o.arc(q.x - camX, q.y - camY, 26, 0, TAU); o.fill(); }
      o.globalCompositeOperation = 'source-over'; b.drawImage(G.ov, 0, 0);
    }
    function updVis(dt) {
      visT -= dt; if (visT > 0) return; visT = 0.08; visSet = new Set(); const v = viewer(); if (!v) return;
      for (const q of P) { if (!q.alive) continue; if (q.team === v.team) { visSet.add(q.id); continue; } if (q.revT > 0) { visSet.add(q.id); continue; } for (const a of P) { if (!a.alive || a.team !== v.team) continue; if (hyp(a.x - q.x, a.y - q.y) < VR && los(a.x, a.y, q.x, q.y)) { visSet.add(q.id); break; } } }
    }
    function line(b, x0, y0, x1, y1, col) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let er = dx + dy, n = 0; b.fillStyle = col; while (n++ < 900) { b.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * er; if (e2 >= dy) { er += dy; x0 += sx; } if (e2 <= dx) { er += dx; y0 += sy; } } }
    function drawWorld(b) {
      const at = atlas(), cx = Math.round(camX), cy = Math.round(camY), x0 = Math.max(0, Math.floor(cx / T)), y0 = Math.max(0, Math.floor(cy / T)), x1 = Math.min(MW - 1, Math.floor((cx + G.bw) / T)), y1 = Math.min(MH - 1, Math.floor((cy + G.bh) / T));
      b.fillStyle = '#1a2130'; b.fillRect(0, 0, G.bw, G.bh);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const t = MAP[y * MW + x], h = ((x * 7 + y * 13) ^ (x * y)) & 3; let ti = 0;
        if (t === WL) ti = 9; else if (t === SN) ti = h === 0 ? 1 : 0; else if (t === PV) ti = h === 0 ? 3 : 2; else if (t === SA) ti = 4; else if (t === SB) ti = 5; else if (t === CR) ti = 10; else if (t === ICE) ti = 6; else if (t === SPA) ti = 7; else if (t === SPD_) ti = 8;
        b.drawImage(at, ti * T, 0, T, T, x * T - cx, y * T - cy, T, T);
        if (t !== WL && tAt(x, y - 1) === WL) b.drawImage(at, 11 * T, 0, T, 7, x * T - cx, y * T - cy, T, 7);
        else if (t === WL && y > 0 && !BLKT(tAt(x, y - 1))) { b.fillStyle = '#e8f0f8'; b.fillRect(x * T - cx, y * T - cy, T, 2); b.fillStyle = '#b8c8d8'; b.fillRect(x * T - cx + ((x * 5) % 7), y * T - cy + 2, 3, 1); }
        if (t === WL && ((x * 31 + y * 17) % 11) === 0) { b.fillStyle = '#dfe9f2'; b.fillRect(x * T - cx + 3, y * T - cy + 4, 2, 1); b.fillRect(x * T - cx + 8, y * T - cy + 8, 1, 1); }
        if (ZW[y * MW + x]) { b.fillStyle = '#bfe8ff'; b.fillRect(x * T - cx, y * T - cy - 4, T, T); b.fillStyle = '#e8f8ff'; b.fillRect(x * T - cx, y * T - cy - 4, T, 3); b.fillStyle = '#8cc4e6'; b.fillRect(x * T - cx, y * T - cy + T - 5, T, 1); b.fillRect(x * T - cx + 3, y * T - cy, 1, 5); }
      }
      for (const s of ['A', 'B']) { b.globalAlpha = 0.22; tx(b, s, SITE[s].x - cx, SITE[s].y - cy - 14, '#ffffff', 'center', 4); b.globalAlpha = 1; }
      /* spawn barriers */
      if (RS && RS.ph === 'buy') { b.fillStyle = 'rgba(58,224,200,' + (0.35 + 0.15 * Math.sin(G.t * 6)) + ')'; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = MAP[y * MW + x]; if (t !== SPA && t !== SPD_) continue; [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => { const n = tAt(x + dx, y + dy); if (n !== t && !BLKT(n)) b.fillRect(x * T - cx + (dx > 0 ? T - 2 : 0), y * T - cy + (dy > 0 ? T - 2 : 0), dx ? 2 : T, dy ? 2 : T); }); } }
      /* ground zones */
      for (const z of Z) { const zx = z.x - cx, zy = z.y - cy;
        if (z.k === 'molly') { for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = Math.sqrt(i / 26) * z.r, fx = zx + Math.cos(a) * r, fy = zy + Math.sin(a) * r, fl = Math.sin(G.t * 12 + i) > 0; b.fillStyle = fl ? '#ff9a3c' : '#e8502c'; b.fillRect(Math.round(fx), Math.round(fy), 2, fl ? 3 : 2); } b.globalAlpha = 0.25; b.fillStyle = '#ff6a2a'; b.beginPath(); b.arc(zx, zy, z.r, 0, TAU); b.fill(); b.globalAlpha = 1; }
        if (z.k === 'trip' && Array.isArray(z.ex)) { const v = viewer(); if (v && (v.team === z.team || Math.sin(G.t * 9) > 0.6)) { line(b, z.ex[0] - cx, z.ex[1] - cy, z.ex[2] - cx, z.ex[3] - cy, v.team === z.team ? '#7cff9a' : '#ff6060'); b.fillStyle = '#2a3040'; b.fillRect(z.ex[0] - cx - 1, z.ex[1] - cy - 1, 3, 3); b.fillRect(z.ex[2] - cx - 1, z.ex[3] - cy - 1, 3, 3); } }
      }
      /* charge */
      if (CH && (CH.pl || CH.car === 0)) { const x = Math.round(CH.x - cx), y = Math.round(CH.y - cy); b.fillStyle = '#1a1a22'; b.fillRect(x - 4, y - 3, 8, 6); b.fillStyle = CH.pl ? (Math.sin(G.t * (CH.timer < 10 ? 20 : 8)) > 0 ? '#ff4040' : '#802020') : '#ffb84a'; b.fillRect(x - 2, y - 1, 4, 2); b.fillStyle = '#7a8090'; b.fillRect(x - 4, y - 3, 8, 1); if (CH.pl) { b.globalAlpha = 0.5; b.strokeStyle = '#ff4040'; b.beginPath(); b.arc(x, y, 6 + (G.t * 20) % 14, 0, TAU); b.stroke(); b.globalAlpha = 1; } }
      /* players */
      const v = viewer();
      for (const p of P) {
        if (!p.alive) continue; if (!(p === me || visSet.has(p.id))) continue;
        const x = Math.round(p.x - cx), y = Math.round(p.y - cy), r = rel(p, v), gi = p === me ? curG(p) : (p.gcur != null ? p.gcur : curG(p)), gl = GUNS[gi] ? GUNS[gi].len : 3;
        b.fillStyle = 'rgba(10,16,30,.35)'; b.fillRect(x - 4, y + 3, 9, 3);
        const ca = Math.cos(p.a), sa = Math.sin(p.a); line(b, x + ca * 3 + sa * 1.4, y + sa * 3 - ca * 1.4, x + ca * (4 + gl) + sa * 1.4, y + sa * (4 + gl) - ca * 1.4, '#1b1f2a');
        const dir = ((Math.round(p.a / TAU * 16) % 16) + 16) % 16; b.drawImage(agSprite(p.ag, r, dir), x - 7, y - 7);
        line(b, x + ca * 4 + sa * 1.4, y + sa * 4 - ca * 1.4, x + ca * (4 + gl) + sa * 1.4, y + sa * (4 + gl) - ca * 1.4, gi === 5 ? '#5a6478' : '#3a4050');
        if (p.buffT > 0) { b.fillStyle = 'rgba(255,207,74,.5)'; b.fillRect(x - 7, y + 7, 15, 1); }
        if (p.slowT > 0 || p.stunT > 0) { b.fillStyle = '#9fe0ff'; b.fillRect(x - 5 + ((G.t * 10) | 0) % 10, y - 9, 2, 1); }
        if (p.revT > 0 && r === 1) { b.strokeStyle = 'rgba(255,90,90,.8)'; b.strokeRect(x - 8.5, y - 8.5, 17, 17); }
        if (r === 0 && p !== me) { ts(b, p.name.slice(0, 6), x, y - 14, '#bff8ef', 'center', '#05080e'); }
        if (CH && CH.car === p.id && r === 0) { b.fillStyle = '#ffb84a'; b.fillRect(x + 4, y - 9, 4, 3); }
        if (p.use) { const pr = (sideOf(p) === 'atk' ? CH.pT / 4 : CH.dT / 7); b.fillStyle = '#05080e'; b.fillRect(x - 8, y + 9, 16, 3); b.fillStyle = sideOf(p) === 'atk' ? '#ffb84a' : '#3ae0c8'; b.fillRect(x - 7, y + 10, Math.round(14 * clamp(pr, 0, 1)), 1); }
      }
      /* projectiles + fx */
      for (const j of PJ) { const k = clamp(j.t / j.d, 0, 1), x = j.x0 + (j.x1 - j.x0) * k - cx, y = j.y0 + (j.y1 - j.y0) * k - cy - Math.sin(k * Math.PI) * 10; b.fillStyle = { smk: '#c8b8f0', mol: '#ff8a3c', fla: '#fff8b0', pul: '#ffe04a', frg: '#5a6a40', con: '#7ab8ff' }[j.k] || '#fff'; b.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); b.fillStyle = 'rgba(0,0,0,.3)'; b.fillRect(Math.round(j.x0 + (j.x1 - j.x0) * k - cx) - 1, Math.round(j.y0 + (j.y1 - j.y0) * k - cy) + 1, 3, 1); }
      for (const f of FX) {
        if (f.k === 't') { b.globalAlpha = 1 - f.t / 0.09; line(b, f.x - cx, f.y - cy, f.x2 - cx, f.y2 - cy, '#fff2b0'); b.globalAlpha = 1; b.fillStyle = '#fff8d0'; b.fillRect(Math.round(f.x2 - cx), Math.round(f.y2 - cy), 1, 1); }
        else if (f.k === 'mz') { b.fillStyle = '#fff4a0'; b.fillRect(Math.round(f.x - cx) - 1, Math.round(f.y - cy) - 1, 3, 3); }
        else if (f.k === 'bm') { const k = f.t / 0.45; if (f.r > 0) { b.globalAlpha = 1 - k; b.fillStyle = k < 0.3 ? '#fff4c0' : '#ff8a30'; b.beginPath(); b.arc(f.x - cx, f.y - cy, f.r * (0.4 + k * 0.6), 0, TAU); b.fill(); b.globalAlpha = 1; } else { b.globalAlpha = 1 - k; b.strokeStyle = f.r === -1 ? '#ffe04a' : f.r === -2 ? '#7ab8ff' : '#7cff9a'; b.beginPath(); b.arc(f.x - cx, f.y - cy, (f.r === -1 ? 120 : f.r === -2 ? 66 : 170) * k, 0, TAU); b.stroke(); b.globalAlpha = 1; } }
        else if (f.k === 'fl') { b.globalAlpha = Math.max(0, 1 - f.t / 0.3); b.fillStyle = '#ffffff'; b.beginPath(); b.arc(f.x - cx, f.y - cy, 10 + f.t * 120, 0, TAU); b.fill(); b.globalAlpha = 1; }
        else if (f.k === 'p') { b.fillStyle = f.c; b.fillRect(Math.round(f.x - cx), Math.round(f.y - cy), 2, 2); }
        else if (f.k === 'dsh') { b.globalAlpha = 1 - f.t / 0.4; b.fillStyle = '#ffcf4a'; b.fillRect(Math.round(f.x - cx) - 3, Math.round(f.y - cy) - 3, 6, 6); b.globalAlpha = 1; }
      }
      /* smoke (drawn over players so it hides them) */
      for (const z of Z) if (z.k === 'smoke') { const zx = z.x - cx, zy = z.y - cy, grow = Math.min(1, z.t / 0.4), fade = Math.min(1, z.life / 0.8), r = z.r * grow;
        b.globalAlpha = 0.93 * fade; b.fillStyle = '#5c5378'; b.beginPath(); b.arc(zx, zy, r, 0, TAU); b.fill(); b.fillStyle = '#7a6f9c'; for (let i = 0; i < 7; i++) { const a = i * 0.9 + G.t * 0.25 + z.id; b.beginPath(); b.arc(zx + Math.cos(a) * r * 0.45, zy + Math.sin(a) * r * 0.45, r * 0.42, 0, TAU); b.fill(); } b.fillStyle = '#9a90bc'; b.beginPath(); b.arc(zx - r * 0.2, zy - r * 0.25, r * 0.35, 0, TAU); b.fill(); b.globalAlpha = 1; }
      for (const n of DN) { const k = n.t / 0.8; ts(b, n.s, n.x - cx, n.y - cy - k * 10, '#ffe080', 'center', '#05080e'); }
      if (v && v.alive) vision(v, b);
      /* snowfall */
      if (flake.length < 40) for (let i = 0; i < 40; i++) flake.push([Math.random() * 400, Math.random() * 800, 0.4 + Math.random()]);
      b.fillStyle = 'rgba(255,255,255,.7)'; for (const f of flake) { f[1] += f[2] * 0.6; f[0] += Math.sin(G.t + f[1] * 0.05) * 0.2; const x = ((f[0] - cx * 0.3) % G.bw + G.bw) % G.bw, y = ((f[1] - cy * 0.3) % G.bh + G.bh) % G.bh; b.fillRect(x | 0, y | 0, f[2] > 1 ? 2 : 1, 1); }
    }
    function miniMap() {
      if (G.mini) return G.mini; const [o, c] = cv(MW, MH); for (let i = 0; i < MW * MH; i++) { const t = MAP[i]; c.fillStyle = t === WL ? '#0d1420' : t === CR ? '#4a3a2a' : t === ICE ? '#5a8aa8' : t === SA || t === SB ? '#4a5a70' : t === SPA || t === SPD_ ? '#2e3a40' : '#2c3646'; c.fillRect(i % MW, (i / MW) | 0, 1, 1); } G.mini = o; return o;
    }
    function drawHUD(b) {
      const px = G.px, py = G.py, pw = G.pw, ph = G.ph, v = viewer(), C = ctl(); G.menu = [];
      /* minimap */
      const ms = ph > 330 ? 1 : 0.8, mw = MW * ms, mh = MH * ms, mx = px + 3, my = py + 3; b.fillStyle = '#05080e'; b.fillRect(mx - 1, my - 1, mw + 2, mh + 2); b.globalAlpha = 0.85; b.drawImage(miniMap(), mx, my, mw, mh); b.globalAlpha = 1;
      for (const s of ['A', 'B']) ts(b, s, mx + SITE[s].x / T * ms, my + SITE[s].y / T * ms - 2, '#ffffff', 'center');
      for (const p of P) { if (!p.alive || !(p === me || visSet.has(p.id))) continue; b.fillStyle = p === me ? '#ffffff' : rel(p, v) === 0 ? '#3ae0c8' : '#ff5a5a'; b.fillRect(Math.round(mx + p.x / T * ms) - 1, Math.round(my + p.y / T * ms) - 1, 2, 2); }
      if (CH && (CH.pl || CH.car === 0 || (v && pById(CH.car) && pById(CH.car).team === v.team))) { b.fillStyle = Math.sin(G.t * 8) > 0 ? '#ffb84a' : '#ff4040'; b.fillRect(Math.round(mx + CH.x / T * ms) - 1, Math.round(my + CH.y / T * ms) - 1, 3, 3); }
      /* score + timer */
      if (M && RS) {
        const mine = me ? me.team : 0, sc0 = M.sc[mine], sc1 = M.sc[1 - mine], w = 74, x = Math.round(Math.max(mx + mw + 4, px + pw / 2 - w / 2)), y = py + 3;
        pan(b, x, y, w, 27, '#3ae0c8', '#0f1722'); tx(b, String(sc0), x + 8, y + 5, '#3ae0c8'); tx(b, String(sc1), x + w - 8, y + 5, '#ff5a5a', 'right');
        const tt = Math.max(0, Math.ceil(RS.t)), tstr = RS.ph === 'plant' ? 'CHARGE' : Math.floor(tt / 60) + ':' + String(tt % 60).padStart(2, '0'); tx(b, tstr, x + w / 2, y + 5, RS.ph === 'plant' ? (Math.sin(G.t * 10) > 0 ? '#ff5a5a' : '#ffb84a') : RS.ph === 'buy' ? '#ffb84a' : '#e8f4f2', 'center');
        const side = me ? sideOf(me) : 'atk'; ts(b, (side === 'atk' ? 'ATTACK' : 'DEFEND') + ' R' + (M.rn + 1), x + w / 2, y + 14, '#8aa0b8', 'center');
        const al = P.filter(p => p.team === mine), en = P.filter(p => p.team !== mine);
        al.forEach((p, i) => { b.fillStyle = p.alive ? '#3ae0c8' : '#2a3a40'; b.fillRect(x + 3 + i * 4, y + 21, 3, 3); }); en.forEach((p, i) => { b.fillStyle = p.alive ? '#ff5a5a' : '#402a2e'; b.fillRect(x + w - 6 - i * 4, y + 21, 3, 3); });
      }
      /* kill feed */
      FEED.forEach((f, i) => { const y = py + 32 + i * 8 + (RS && RS.ph === 'buy' ? 16 : 0), mine = me ? me.team : 0, s1 = f.a.slice(0, 7), s2 = f.b.slice(0, 7), w = swid(s1) + swid(s2) + 18, x = px + pw - w - 3; b.globalAlpha = Math.min(1, (6 - f.t) * 2); b.fillStyle = 'rgba(5,8,14,.75)'; b.fillRect(x - 2, y - 1, w + 4, 7); ts(b, s1, x, y, f.ta === mine ? '#3ae0c8' : '#ff5a5a'); ts(b, f.g >= 0 ? '>' : f.g === -3 ? '*' : '+', x + swid(s1) + 6, y, '#e8f4f2'); ts(b, s2, x + w, y, f.tb === mine ? '#3ae0c8' : '#ff5a5a', 'right'); b.globalAlpha = 1; });
      if (!me) return;
      /* buy phase */
      if (RS && RS.ph === 'buy' && me.alive) btn(b, Object.assign(C.buy, { fn: () => { G.buy = true; } }), 'BUY', false, '#ffb84a');
      /* bottom-left: health, gun */
      const hy = py + ph - 32;
      if (me.alive) {
        pan(b, px + 4, hy, 62, 18, '#3ae0c8', 'rgba(15,23,34,.9)'); tx(b, String(Math.ceil(me.hp)), px + 9, hy + 3, me.hp < 35 ? '#ff5a5a' : '#ffffff'); if (me.ar > 0) ts(b, '+' + Math.ceil(me.ar), px + 30, hy + 4, '#8ac8ff');
        b.fillStyle = '#26323e'; b.fillRect(px + 8, hy + 12, 54, 3); b.fillStyle = me.hp < 35 ? '#ff5a5a' : '#e8f4f2'; b.fillRect(px + 8, hy + 12, Math.round(54 * me.hp / 100), 2); b.fillStyle = '#8ac8ff'; b.fillRect(px + 8, hy + 14, Math.round(54 * me.ar / 50), 1);
        ts(b, '$' + me.cr, px + 62, hy + 4, '#ffb84a', 'right');
        const gi = curG(me), g = GUNS[gi]; btn(b, Object.assign(C.swp, { fn: swap }), g.n, false); ts(b, me.rlT > 0 ? 'RELOAD' : me.mag[gi] + '/' + me.res[gi], px + 35, C.swp.y - 7, me.mag[gi] <= Math.ceil(g.mag * 0.2) ? '#ff5a5a' : '#e8f4f2', 'center', '#05080e');
        if (CH && CH.car === me.id) ts(b, 'YOU HAVE THE CHARGE', px + 35, C.swp.y - 14, '#ffb84a', 'center', '#05080e');
      } else if (!overD) { const s = spect(); pan(b, px + pw / 2 - 60, py + ph - 30, 120, 18, '#ff5a5a'); tx(b, 'YOU DIED', px + pw / 2, py + ph - 26, '#ff5a5a', 'center'); if (s) ts(b, 'WATCHING ' + s.name, px + pw / 2, py + ph - 38, '#e8f4f2', 'center', '#05080e'); }
      /* controls */
      if (me.alive) {
        const touch = !G.lastMouse;
        const circ = (c, label, sub, ready, col, frac) => { b.globalAlpha = ready ? 0.95 : 0.5; b.fillStyle = '#05080e'; b.beginPath(); b.arc(c.x, c.y, c.r + 1, 0, TAU); b.fill(); b.fillStyle = ready ? col : '#26323e'; b.beginPath(); b.arc(c.x, c.y, c.r - 1, 0, TAU); b.fill(); if (frac != null && frac < 1) { b.fillStyle = '#131c28'; b.beginPath(); b.moveTo(c.x, c.y); b.arc(c.x, c.y, c.r - 1, -Math.PI / 2 + frac * TAU, Math.PI * 1.5); b.closePath(); b.fill(); } tx(b, label, c.x, c.y - 5, ready ? '#05080e' : '#8aa0b8', 'center'); if (sub) ts(b, sub, c.x, c.y + 3, ready ? '#05080e' : '#8aa0b8', 'center'); b.globalAlpha = 1; };
        const A = AG[me.ag];
        circ(C.q, 'Q', String(me.q), me.q > 0, A.acc); circ(C.e, 'E', String(me.e), me.e > 0, A.acc); circ(C.x, 'X', me.ult >= ULT ? 'ULT' : me.ult + '/' + ULT, me.ult >= ULT, '#ffb84a', me.ult / ULT);
        if (canUse()) { const c = C.use; b.fillStyle = '#05080e'; b.beginPath(); b.arc(c.x, c.y, c.r + 1, 0, TAU); b.fill(); b.fillStyle = sideOf(me) === 'atk' ? '#ffb84a' : '#3ae0c8'; b.beginPath(); b.arc(c.x, c.y, c.r - 1, 0, TAU); b.fill(); ts(b, sideOf(me) === 'atk' ? 'PLANT' : 'DEFUSE', c.x, c.y - 2, '#05080e', 'center'); ts(b, touch ? 'HOLD' : 'HOLD F', c.x, c.y - 14 - c.r + 10, '#ffffff', 'center', '#05080e'); }
        if (touch) {
          circ(C.rld, 'R', '', me.rlT <= 0, '#e8f4f2');
          const a = C.ac; b.globalAlpha = 0.5; b.fillStyle = '#05080e'; b.beginPath(); b.arc(a.x, a.y, a.r + 1, 0, TAU); b.fill(); b.globalAlpha = 0.85; b.strokeStyle = '#3ae0c8'; b.beginPath(); b.arc(a.x, a.y, a.r, 0, TAU); b.stroke(); b.setLineDash([2, 2]); b.beginPath(); b.arc(a.x, a.y, a.r * 0.5, 0, TAU); b.stroke(); b.setLineDash([]); b.globalAlpha = 1;
          let kx = a.x, ky = a.y; if (G.am) { const dx = G.am.x - a.x, dy = G.am.y - a.y, L = hyp(dx, dy), k2 = Math.min(1, a.r / Math.max(1, L)); kx = a.x + dx * k2; ky = a.y + dy * k2; } b.fillStyle = G.inp.fire ? '#ff8060' : '#e8f4f2'; b.beginPath(); b.arc(kx, ky, 6, 0, TAU); b.fill();
          if (G.mv) { b.globalAlpha = 0.45; b.strokeStyle = '#e8f4f2'; b.beginPath(); b.arc(G.mv.cx, G.mv.cy, 22, 0, TAU); b.stroke(); b.fillStyle = '#e8f4f2'; b.beginPath(); b.arc(G.mv.x, G.mv.y, 7, 0, TAU); b.fill(); b.globalAlpha = 1; }
          else if (RS && RS.ph === 'buy') ts(b, 'DRAG HERE TO MOVE', px + pw * 0.28, py + ph * 0.62, 'rgba(255,255,255,.8)', 'center', '#05080e');
        } else { ts(b, 'WASD MOVE  CLICK FIRE  Q E X ABILITIES  F PLANT/DEFUSE  R RELOAD  1/2 SWAP  B BUY', px + pw / 2, py + ph - 7, 'rgba(232,244,242,.55)', 'center'); if (G.mouse) { const [x2, y2] = G.mouse, sp = Math.round(2 + spreadOf(me, GUNS[curG(me)]) * 40); b.fillStyle = '#3ae0c8'; b.fillRect(Math.round(x2) - sp - 2, Math.round(y2), 2, 1); b.fillRect(Math.round(x2) + sp + 1, Math.round(y2), 2, 1); b.fillRect(Math.round(x2), Math.round(y2) - sp - 2, 1, 2); b.fillRect(Math.round(x2), Math.round(y2) + sp + 1, 1, 2); b.fillRect(Math.round(x2), Math.round(y2), 1, 1); } }
        if (G.ab) { const [x, y] = abTarget(G.ab), rr = abRng(me, G.ab.s); b.globalAlpha = 0.6; b.strokeStyle = A.acc; if (rr) { b.setLineDash([2, 3]); b.beginPath(); b.arc(me.x - camX, me.y - camY, rr, 0, TAU); b.stroke(); b.setLineDash([]); b.beginPath(); b.arc(x - camX, y - camY, 8, 0, TAU); b.stroke(); } b.globalAlpha = 1; ts(b, A[G.ab.s].n, C.ac.x - 30, C.ac.y - 70, A.acc, 'center', '#05080e'); }
      }
      /* banners */
      if (RS && RS.ph === 'buy' && me.alive && !BAN) ts(b, 'BUY PHASE - ' + Math.ceil(RS.t), px + pw / 2, py + 50, '#ffb84a', 'center', '#05080e');
      if (RS && RS.ph === 'plant') { const k = CH.dT / 7; if (k > 0) { const w = 80, x = px + pw / 2 - w / 2, y = py + 62; b.fillStyle = '#05080e'; b.fillRect(x - 1, y - 1, w + 2, 5); b.fillStyle = '#3ae0c8'; b.fillRect(x, y, Math.round(w * k), 3); b.fillStyle = '#ffffff'; b.fillRect(x + w / 2, y - 1, 1, 5); ts(b, 'DEFUSING', px + pw / 2, y + 6, '#3ae0c8', 'center', '#05080e'); } }
      if (RS && RS.ph === 'live' && CH && CH.pT > 0) { const w = 80, x = px + pw / 2 - w / 2, y = py + 62; b.fillStyle = '#05080e'; b.fillRect(x - 1, y - 1, w + 2, 5); b.fillStyle = '#ffb84a'; b.fillRect(x, y, Math.round(w * CH.pT / 4), 3); ts(b, 'PLANTING', px + pw / 2, y + 6, '#ffb84a', 'center', '#05080e'); }
      if (BAN) { const k = BAN.t, a = Math.min(1, k * 4, (BAN.d - k) * 3); b.globalAlpha = clamp(a, 0, 1); if (BAN.big) { const y = py + ph * 0.32; b.fillStyle = 'rgba(5,8,14,.8)'; b.fillRect(px, y - 6, pw, 34); b.fillStyle = BAN.good ? '#3ae0c8' : '#ff5a5a'; b.fillRect(px, y - 6, pw, 1); b.fillRect(px, y + 27, pw, 1); tx(b, BAN.s, px + pw / 2, y, BAN.good ? '#3ae0c8' : '#ff5a5a', 'center', 2); ts(b, BAN.sub, px + pw / 2, y + 18, '#e8f4f2', 'center'); } else { const w = swid(BAN.s) + 16, y = py + 74; b.fillStyle = 'rgba(5,8,14,.75)'; b.fillRect(px + pw / 2 - w / 2, y - 3, w, 11); ts(b, BAN.s, px + pw / 2, y, '#ffffff', 'center'); } b.globalAlpha = 1; }
      if (G.toast && G.toast.t > 0) { const w = swid(G.toast.s) + 14, y = py + ph * 0.55; pan(b, px + (pw - w) / 2, y, w, 12, '#ffb84a'); ts(b, G.toast.s, px + pw / 2, y + 4, '#ffd890', 'center'); }
      if (hurtFlash > 0) { b.globalAlpha = hurtFlash * 0.35; b.fillStyle = '#ff2020'; b.fillRect(px, py, pw, 3); b.fillRect(px, py + ph - 3, pw, 3); b.fillRect(px, py, 3, ph); b.fillRect(px + pw - 3, py, 3, ph); b.globalAlpha = 1; }
      if (blindT > 0) { b.globalAlpha = Math.min(1, blindT * 1.2); b.fillStyle = '#ffffff'; b.fillRect(0, 0, G.bw, G.bh); b.globalAlpha = 1; }
    }
    /* ---------- menus ---------- */
    function bgArt(b) {
      if (!G.titleBg) { const [o, c] = cv(G.bw, G.bh), R = mulberry(31); const H = G.bh, W = G.bw;
        for (let y = 0; y < H; y++) { const k = y / H; c.fillStyle = 'rgb(' + Math.round(10 + 14 * k) + ',' + Math.round(14 + 26 * k) + ',' + Math.round(34 + 30 * k) + ')'; c.fillRect(0, y, W, 1); }
        for (let i = 0; i < 90; i++) { c.fillStyle = R() < 0.2 ? '#bfe8ff' : '#6a7c9a'; c.fillRect((R() * W) | 0, (R() * H * 0.6) | 0, 1, 1); }
        for (let x = 0; x < W; x++) { const a = Math.sin(x * 0.045) * 14 + Math.sin(x * 0.11) * 6, y0 = H * 0.18 + a; for (let k = 0; k < 26; k++) { c.fillStyle = 'rgba(58,224,200,' + (0.16 * (1 - k / 26)) + ')'; c.fillRect(x, Math.round(y0 + k * 2), 1, 2); } }
        const ridge = (base, amp, f, col, sd) => { c.fillStyle = col; for (let x = 0; x < W; x++) { const y = Math.round(H * base - Math.abs(Math.sin(x * f + sd)) * amp - Math.sin(x * f * 2.7 + sd) * amp * 0.3); c.fillRect(x, y, 1, H - y); } };
        ridge(0.62, 50, 0.018, '#24304a', 1); ridge(0.7, 34, 0.03, '#2e3c58', 3);
        const dx = Math.round(W * 0.7), dy = Math.round(H * 0.62); c.fillStyle = '#121a28'; c.fillRect(dx - 18, dy - 10, 36, 30); for (let y = -16; y < 0; y++) { const w = Math.round(Math.sqrt(Math.max(0, 256 - y * y)) * 1.1); c.fillRect(dx - w, dy - 10 + y, w * 2, 1); } c.fillStyle = '#ffb84a'; c.fillRect(dx - 2, dy - 20, 4, 10); c.fillRect(dx - 10, dy + 2, 3, 3); c.fillRect(dx + 7, dy + 2, 3, 3);
        ridge(0.8, 16, 0.05, '#dfe9f2', 5); c.fillStyle = '#dfe9f2'; c.fillRect(0, Math.round(H * 0.8), W, H); for (let i = 0; i < 70; i++) { c.fillStyle = R() < 0.5 ? '#c4d3e2' : '#f6fbff'; c.fillRect((R() * W) | 0, Math.round(H * 0.8 + R() * H * 0.2), 2, 1); }
        G.titleBg = o; }
      b.drawImage(G.titleBg, 0, 0);
      b.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 40; i++) { const x = (i * 53 + G.t * (8 + i % 5)) % G.bw, y = (i * 97 + G.t * (14 + i % 7) * 1.5) % G.bh; b.fillRect(x | 0, y | 0, 1, 1); }
    }
    function drawTitle(b) {
      const px = G.px, py = G.py, pw = G.pw, ph = G.ph; G.menu = []; bgArt(b);
      const cw = Math.min(pw - 12, 190), x = Math.round(px + (pw - cw) / 2); let y = Math.round(py + Math.max(14, ph * 0.08));
      const tsc = pw > 150 ? 3 : 2; tx(b, 'SITEBREAK', px + pw / 2, y, '#e8f4f2', 'center', tsc, '#05080e'); y += 7 * tsc + 5;
      b.fillStyle = '#3ae0c8'; b.fillRect(px + pw / 2 - 30, y, 60, 1); b.fillStyle = '#ffb84a'; b.fillRect(px + pw / 2 - 4, y, 8, 1); y += 4;
      ts(b, '5V5 TACTICAL SHOOTER', px + pw / 2, y, '#bfe8ff', 'center', '#05080e'); y += 14;
      const inL = typeof NET !== 'undefined' && NET.s && NET.s.kind === 'sitebreak';
      btn(b, { x, y, w: cw, h: 20, fn: () => { G.scr = 'agents'; } }, 'VS BOTS', false, '#3ae0c8'); y += 25;
      btn(b, { x, y, w: cw, h: 20, fn: () => LOBBY.open(self) }, inL ? 'LOBBY ' + NET.s.code + ' (' + NET.s.players.length + ')' : 'VS FRIENDS', false, '#ffb84a'); y += 28;
      pan(b, x, y, cw, 52, '#3a4a5e'); ts(b, 'BOT SKILL', x + 6, y + 5, '#8aa0b8'); const bw = Math.floor((cw - 12) / 3);
      DIFF.forEach((d, i) => { const r = { x: x + 4 + i * (bw + 2), y: y + 12, w: bw, h: 13, fn: () => { SV.diff = i; save(); } }; btn(b, r, d.n, SV.diff === i); });
      ts(b, 'FRIENDS', x + 6, y + 30, '#8aa0b8'); const bw2 = Math.floor((cw - 10) / 2);
      [['SAME TEAM', 0], ['VERSUS', 1]].forEach(([n, v], i) => btn(b, { x: x + 4 + i * (bw2 + 2), y: y + 37, w: bw2, h: 12, fn: () => { SV.mode = v; save(); } }, n, SV.mode === v)); y += 58;
      pan(b, x, y, cw, 26, '#3a4a5e'); b.drawImage(agSprite(SV.ag, 0, 12), x + 6, y + 6); tx(b, AG[SV.ag].n, x + 26, y + 5, AG[SV.ag].acc); ts(b, AG[SV.ag].role, x + 26, y + 15, '#8aa0b8'); ts(b, 'W ' + SV.w + '  L ' + SV.l, x + cw - 6, y + 6, '#e8f4f2', 'right'); y += 30;
      ts(b, 'PLANT THE CHARGE OR STOP IT. FIRST TO 7.', px + pw / 2, Math.min(py + ph - 18, y + 4), '#e8f4f2', 'center', '#05080e');
      ts(b, 'A GREG PAUL PRODUCTION', px + pw / 2, py + ph - 9, 'rgba(255,255,255,.45)', 'center');
    }
    function drawAgents(b, online) {
      const px = G.px, py = G.py, pw = G.pw, ph = G.ph; G.menu = []; bgArt(b); b.fillStyle = 'rgba(5,8,14,.55)'; b.fillRect(0, 0, G.bw, G.bh);
      const cw = Math.min(pw - 10, 196), x = Math.round(px + (pw - cw) / 2); let y = Math.round(py + 10);
      tx(b, online ? 'PICK YOUR AGENT ' + Math.ceil(pickT) : 'PICK YOUR AGENT', px + pw / 2, y, '#e8f4f2', 'center', 1, '#05080e'); y += 12;
      const mine = online ? (picks && picks[net.me] != null ? picks[net.me] : SV.ag) : SV.ag, rh = Math.max(24, Math.min(34, Math.floor((ph - 120) / 5)));
      AG.forEach((A, i) => { const r = { x, y, w: cw, h: rh - 3, fn: () => { SV.ag = i; save(); if (online) { picks[net.me] = i; if (net.host) NET.bcast({ k: 'pks', n: net.n, P: picks }); else NET.send({ k: 'pk', n: net.n, ag: i }); } } };
        const on = mine === i; pan(b, r.x, r.y, r.w, r.h, on ? A.acc : '#3a4a5e', on ? '#1e2a38' : '#121a26'); G.menu.push(r);
        const sp = agSprite(i, 0, 12); b.drawImage(sp, 0, 0, 15, 15, r.x + 3, r.y + (r.h - 15) / 2, 15, 15);
        tx(b, A.n, r.x + 22, r.y + 3, A.acc); ts(b, A.role, r.x + r.w - 4, r.y + 4, '#8aa0b8', 'right');
        if (rh >= 30) ts(b, 'Q ' + A.q.n + '  E ' + A.e.n + '  X ' + A.x.n, r.x + 22, r.y + 13, '#e8f4f2'); if (rh >= 30) ts(b, A.blurb, r.x + 22, r.y + 20, '#8aa0b8'); else ts(b, 'Q ' + A.q.n + ' E ' + A.e.n + ' X ' + A.x.n, r.x + 22, r.y + 12, '#e8f4f2');
        if (online && picks) { const who = Object.keys(picks).filter(k => picks[k] === i && k !== net.me).length; if (who) ts(b, who + ' FRIEND' + (who > 1 ? 'S' : ''), r.x + r.w - 4, r.y + r.h - 8, '#ffb84a', 'right'); }
        y += rh; });
      y += 4;
      if (!online) { const bw = Math.floor((cw - 6) / 2); btn(b, { x, y, w: bw, h: 18, fn: () => { G.scr = 'title'; } }, 'BACK'); btn(b, { x: x + bw + 6, y, w: bw, h: 18, fn: soloStart }, 'LOCK IN', true); }
      else { if (net.host) btn(b, { x, y, w: cw, h: 18, fn: () => { pickT = 0; } }, 'START NOW', true); else ts(b, 'THE MATCH STARTS WHEN THE TIMER ENDS', px + pw / 2, y + 6, '#e8f4f2', 'center'); }
      ts(b, 'A GREG PAUL PRODUCTION', px + pw / 2, py + ph - 9, 'rgba(255,255,255,.45)', 'center');
    }
    function drawBuy(b) {
      const px = G.px, py = G.py, pw = G.pw, ph = G.ph; G.menu = []; b.fillStyle = 'rgba(5,8,14,.72)'; b.fillRect(0, 0, G.bw, G.bh);
      const cw = Math.min(pw - 10, 196), x = Math.round(px + (pw - cw) / 2); let y = Math.round(py + 34);
      tx(b, 'ARMORY', x + 2, y, '#e8f4f2'); tx(b, '$' + me.cr, x + cw - 2, y, '#ffb84a', 'right'); y += 10; ts(b, Math.ceil(RS.t) + 'S LEFT', x + cw - 2, y, '#8aa0b8', 'right'); y += 8;
      const A = AG[me.ag], rows = [];
      GUNS.forEach((g, i) => { if (i) rows.push([g.n, g.cost, i, (g.sl === 0 ? me.pri : me.sec) === i, g.sl ? 'SIDEARM' : 'PRIMARY']); });
      rows.push([SHIELDS[0].n, SHIELDS[0].cost, 10, me.ar >= 25, '+25']); rows.push([SHIELDS[1].n, SHIELDS[1].cost, 11, me.ar >= 50, '+50']); rows.push(['Q ' + A.q.n, A.q.cost, 20, me.q >= A.q.max, me.q + '/' + A.q.max]);
      const rh = Math.max(13, Math.min(17, Math.floor((ph - 110) / rows.length)));
      rows.forEach(([n, cost, i, own, sub]) => { const r = { x, y, w: cw, h: rh - 2, fn: () => doBuy(i) }; const afford = me.cr >= cost; pan(b, r.x, r.y, r.w, r.h, own ? '#3ae0c8' : afford ? '#3a4a5e' : '#2a2a34', own ? '#16302e' : '#121a26'); G.menu.push(r);
        tx(b, n, r.x + 5, r.y + Math.round(r.h / 2) - 3, own ? '#3ae0c8' : afford ? '#e8f4f2' : '#6a7480'); ts(b, sub, r.x + r.w - 44, r.y + Math.round(r.h / 2) - 2, '#8aa0b8', 'right'); tx(b, own && i < 10 ? 'OWNED' : String(cost), r.x + r.w - 5, r.y + Math.round(r.h / 2) - 3, own ? '#3ae0c8' : afford ? '#ffb84a' : '#6a4a30', 'right'); y += rh; });
      y += 4; btn(b, { x: x + cw / 2 - 34, y, w: 68, h: 16, fn: () => { G.buy = false; } }, 'DONE', true);
      if (G.toast && G.toast.t > 0) { const w = swid(G.toast.s) + 14; pan(b, px + (pw - w) / 2, y + 22, w, 12, '#ffb84a'); ts(b, G.toast.s, px + pw / 2, y + 26, '#ffd890', 'center'); }
    }
    function doBuy(i) { if (isHost()) { const r = buy(me, i); if (r !== 'OK') toast(r); else sfx(990, 0.06, 0.04, 'square'); } else { NET.send({ k: 'b', n: net.n, i }); sfx(990, 0.06, 0.04, 'square'); } }
    function drawOver(b) {
      const px = G.px, py = G.py, pw = G.pw, ph = G.ph; G.menu = []; b.fillStyle = 'rgba(5,8,14,.78)'; b.fillRect(0, 0, G.bw, G.bh);
      const won = me && me.team === overD.win, mine = me ? me.team : 0, cw = Math.min(pw - 10, 190), x = Math.round(px + (pw - cw) / 2); let y = Math.round(py + ph * 0.12);
      tx(b, won ? 'VICTORY' : 'DEFEAT', px + pw / 2, y, won ? '#3ae0c8' : '#ff5a5a', 'center', 3, '#05080e'); y += 28;
      tx(b, overD.sc[mine] + ' - ' + overD.sc[1 - mine], px + pw / 2, y, '#e8f4f2', 'center', 2); y += 22;
      const rows = P.slice().sort((a, c) => (a.team === mine ? 0 : 1) - (c.team === mine ? 0 : 1) || c.k - a.k);
      pan(b, x, y, cw, rows.length * 9 + 12, '#3a4a5e'); ts(b, 'AGENT', x + 6, y + 4, '#8aa0b8'); ts(b, 'K / D', x + cw - 6, y + 4, '#8aa0b8', 'right');
      rows.forEach((p, i) => { const yy = y + 12 + i * 9; b.fillStyle = p.team === mine ? '#3ae0c8' : '#ff5a5a'; b.fillRect(x + 4, yy, 2, 6); ts(b, (p === me ? '> ' : '') + p.name.slice(0, 9), x + 9, yy + 1, p === me ? '#ffffff' : '#c8d4e0'); ts(b, AG[p.ag].n, x + cw * 0.55, yy + 1, AG[p.ag].acc); ts(b, p.k + ' / ' + p.dth, x + cw - 6, yy + 1, '#e8f4f2', 'right'); });
      y += rows.length * 9 + 18; const bw = Math.floor((cw - 6) / 2);
      if (!net) { btn(b, { x, y, w: bw, h: 18, fn: soloStart }, 'PLAY AGAIN', true); btn(b, { x: x + bw + 6, y, w: bw, h: 18, fn: toTitle }, 'MENU'); }
      else if (net.host) { btn(b, { x, y, w: bw, h: 18, fn: () => self.mpRematch() }, 'REMATCH', true); btn(b, { x: x + bw + 6, y, w: bw, h: 18, fn: () => self.mpToLobby() }, 'LOBBY'); }
      else { ts(b, 'WAITING FOR THE HOST', px + pw / 2, y, '#e8f4f2', 'center'); btn(b, { x: x + cw / 2 - 30, y: y + 10, w: 60, h: 16, fn: () => { try { NET.leave(); } catch (_) {} stop(); } }, 'LEAVE'); }
      ts(b, 'A GREG PAUL PRODUCTION', px + pw / 2, py + ph - 9, 'rgba(255,255,255,.45)', 'center');
    }
    /* ---------- game object ---------- */
    self = Object.assign({
      sk, hold: true, noVeil: true, title: 'Sitebreak', how: 'Plant the charge or stop it. Drag left to move, right circle to aim and fire.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      mp: true, mpKind: 'sitebreak', mpMin: 2, mpSub: '5v5, bots fill the empty spots', mpNote: 'Pick SAME TEAM or VERSUS on the title screen before you make the lobby. Empty spots are filled with bots.',
      layout() { lay(); }, reset() {}, enter() { lay(); },
      bind(c) {
        G.cvs = c; c.addEventListener('pointerdown', e => { try { c.setPointerCapture && c.setPointerCapture(e.pointerId); } catch (_) {} pDown(e); });
        c.addEventListener('pointermove', pMove); c.addEventListener('pointerup', pUp); c.addEventListener('pointercancel', pUp); c.addEventListener('contextmenu', e => e.preventDefault());
      },
      key(e) {
        const dn = e.type === 'keydown', code = e.code;
        if (G.scr !== 'match') return false;
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyF', 'Space'].includes(code)) { if (dn) G.keys.add(code); else G.keys.delete(code); G.lastMouse = true; return true; }
        if (!dn) return ['KeyQ', 'KeyE', 'KeyX', 'KeyC', 'KeyR', 'KeyB', 'Digit1', 'Digit2'].includes(code);
        if (!me || overD) return false;
        if (code === 'KeyB') { if (RS && RS.ph === 'buy' && me.alive) G.buy = !G.buy; return true; }
        if (code === 'Escape') { G.buy = false; return true; }
        if (code === 'KeyR') { reload(me); return true; }
        if (code === 'Digit1') { if (me.pri >= 0) me.slot = 0; return true; } if (code === 'Digit2') { me.slot = 1; return true; }
        const s = code === 'KeyQ' ? 'q' : code === 'KeyE' ? 'e' : (code === 'KeyX' || code === 'KeyC') ? 'x' : null;
        if (s && me.alive) { const m = G.mouse ? [me.x + G.mouse[0] - (me.x - camX), me.y + G.mouse[1] - (me.y - camY)] : [me.x + Math.cos(me.a) * 100, me.y + Math.sin(me.a) * 100]; const tx0 = G.mouse ? G.mouse[0] + camX : m[0], ty0 = G.mouse ? G.mouse[1] + camY : m[1]; if (!castLocal(me, s, tx0, ty0) && !canCast(me, s)) toast(s === 'q' ? 'BUY ' + AG[me.ag].q.n + ' IN THE BUY MENU' : s === 'x' ? 'ULT ' + me.ult + '/' + ULT : 'NO CHARGES LEFT'); return true; }
        return false;
      },
      tick(dt) {
        G.t += dt; dt = Math.min(dt, 0.05); if (G.toast) G.toast.t -= dt;
        if (G.scr === 'pick') { pickT -= dt; if (net && net.host && pickT <= 0) hostGo(); return; }
        if (G.scr !== 'match' || !M) return;
        readInput();
        if (isHost()) { localTick(dt); hostTick(dt); }
        else { for (let i = TIMERS.length - 1; i >= 0; i--) { TIMERS[i].t -= dt; if (TIMERS[i].t <= 0) TIMERS.splice(i, 1)[0].fn(); } for (const p of P) if (p !== me && p.alive) follow(p, dt); if (RS) RS.t -= dt; for (const z of Z) { z.t += dt; z.life -= dt; } localTick(dt); }
        updVis(dt);
        for (const f of FX) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.9; f.vy *= 0.9; } }
        FX = FX.filter(f => f.k === 'p' ? f.t < f.life : f.k === 't' ? f.t < 0.09 : f.k === 'mz' ? f.t < 0.05 : f.t < 0.45);
        PJ.forEach(j => j.t += dt); PJ = PJ.filter(j => j.t < j.d); DN.forEach(n => n.t += dt); DN = DN.filter(n => n.t < 0.8); FEED.forEach(f => f.t += dt); FEED = FEED.filter(f => f.t < 6);
        if (BAN) { BAN.t += dt; if (BAN.t > BAN.d) BAN = null; }
        if (me) { if (me.hp < G.lastHp - 0.5 && me.alive) { hurtFlash = Math.min(1, hurtFlash + 0.5); buzz(20); } G.lastHp = me.hp; if (!me.alive) G.buy = false; }
        if (RS && RS.ph !== 'buy') G.buy = false;
        hurtFlash = Math.max(0, hurtFlash - dt * 2.5); shakeT = Math.max(0, shakeT - dt); blindT = Math.max(0, blindT - dt); if (me && isHost() && me.flashT > blindT) blindT = me.flashT;
        if (overD) overD.t += dt;
        const f = viewer(); if (f) { const look = (me && me.alive) ? 26 : 0, tx0 = f.x + Math.cos(f.a) * look - (G.px + G.pw / 2), ty0 = f.y + Math.sin(f.a) * look - (G.py + G.ph * 0.5); camX += (clamp(tx0, -G.px - 30, MW * T - G.bw + 30) - camX) * Math.min(1, dt * 8); camY += (clamp(ty0, -G.py - 40, MH * T - G.bh + 70) - camY) * Math.min(1, dt * 8); }
        this.score = SV.w;
      },
      draw() {
        lay(); const b = bufc(), c = this.ctx; b.imageSmoothingEnabled = false;
        if (G.scr === 'match' && M) {
          const sx = shakeT > 0 ? Math.round((Math.random() - 0.5) * 6 * shakeT * 3) : 0, sy = shakeT > 0 ? Math.round((Math.random() - 0.5) * 6 * shakeT * 3) : 0;
          camX += sx; camY += sy; drawWorld(b); camX -= sx; camY -= sy; drawHUD(b);
          if (overD && overD.t > 1.2) drawOver(b); else if (G.buy && me && me.alive && RS && RS.ph === 'buy') drawBuy(b);
          ts(b, 'A GREG PAUL PRODUCTION', G.px + G.pw / 2, G.py + G.ph - (G.lastMouse ? 14 : 7), 'rgba(255,255,255,.3)', G.lastMouse ? 'center' : 'center');
        } else if (G.scr === 'agents') drawAgents(b, false);
        else if (G.scr === 'pick') drawAgents(b, true);
        else drawTitle(b);
        c.save(); c.imageSmoothingEnabled = false; c.drawImage(G.buf, 0, 0, G.bw, G.bh, -this.ox, -this.oy, G.bw * G.s, G.bh * G.s); c.restore();
      },
      mpHostStart(players) { const n = ((net && net.n) || 0) + 1, list = players.slice(0, 10).map(p => [p.id, (String(p.name || 'AGENT').toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim().slice(0, 9)) || 'AGENT']); const data = { n, list, mode: SV.mode ? 1 : 0, diff: SV.diff }; begin(data, 'h'); return data; },
      mpClientStart(data, id) { begin(data, id); },
      mpRematch() { if (net && net.host && NET.s) { const d = this.mpHostStart(NET.s.players); if (d) NET.start(d); } },
      mpToLobby() { if (net && net.host && NET.s) { try { NET.toLobby(); } catch (_) {} } stop(); LOBBY.open(this); },
      mpMsg(from, d) { if (!net || !d || typeof d !== 'object' || d.n !== net.n) return; if (net.host) hostMsg(from, d); else clientMsg(d); },
      mpLeft(id) { if (!net || !net.host) return; const p = P.find(q => q.pid === id); if (p) { p.pid = null; p.bot = true; p.ai = {}; p.name = p.name.slice(0, 6) + '*'; } },
      mpLobby() { stop(); },
      mpEnd(reason) { stop(); if (reason) toast(String(reason).toUpperCase().replace(/[^A-Z0-9 .!?']/g, '').slice(0, 34)); },
      _dbg: { G, get P() { return P; }, get me() { return me; }, get RS() { return RS; }, get CH() { return CH; }, get M() { return M; }, get Z() { return Z; }, get net() { return net; }, get overD() { return overD; }, get PLAN() { return PLAN; }, soloStart, buy: i => doBuy(i), castLocal: (s, x, y) => castLocal(me, s, x, y), endRound: w => endRound(w, 'TEST'), field, los, SITE, MAP, MW, MH, T },
    }, MIX);
    { let sl = null; Object.defineProperty(self, '_sleep', { configurable: true, get() { return () => { G.titleBg = null; SPR.clear(); G.cache.clear(); if (G.ov) { G.ov.width = 1; G.ov.height = 1; G.ov = null; } if (G.buf) { G.buf.width = 1; G.buf.height = 1; G.buf = null; } if (sl) sl(); }; }, set(f) { sl = f; } }); }
    return self;
  }
  skin('sitebreak', { bg: ['#0f1722', '#05080e'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#e8f4f2', dim: '#8aa0b8', panel: '#131c28', pfg: '#e8f4f2', dark: true, line: '#3ae0c8', lw: 0, r: 2, pal: ['#3ae0c8', '#ffb84a', '#ff5a5a', '#a77cff'], good: '#3ae0c8', bad: '#ff5a5a', font: '"Press Start 2P",monospace', fw: 400, fs: 0.62, mono: '"Silkscreen",monospace', mw: 400, ms: 1, veil: 'rgba(5,8,14,.8)', vfg: '#e8f4f2', slide: '#05080e', sbgc: '#05080e', sfg: '#e8f4f2', sdim: '#8aa0b8', stag: '#3ae0c8', tsize: 22, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeSitebreak(SKINS.sitebreak), 'Sitebreak', SKINS.sitebreak, 'A pixel-art 5v5 tactical shooter. Pick an agent, buy your guns, then plant the charge on A or B or stop the other team from doing it. Smokes, flashes, walls, ults. First to 7. Vs bots or with friends.', '#tactical #fps #pixelart #5v5 #multiplayer', 26.8e9, 6.1e9, 2.4e9, 'sitebreak'));
