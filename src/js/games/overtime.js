  /* ===== Overtime: top-down co-op scrap hauling for GregCorp (inspired by Lethal Company; original names, monsters and art).
     Land on a moon, sneak through a pitch-black facility with a flashlight, carry scrap back to the ship before the ship
     leaves at midnight, and meet the quota every 3 days or get fired out of the airlock. Pixel art in a low-res buffer;
     darkness is a light mask cut by line-of-sight polygons (flashlight cones, lamps). Monsters: Snatcher (hoards scrap),
     Crawler (charges on sight), Lurker (stalks you from behind, hates being looked at), Mannequin (only moves when nobody
     looks at it), Ceiling Leech (drops on your head), Hounds (outside at night, hunt by sound), plus turrets and mines.
     Online co-op via GregNet (mpKind 'overtime', up to 4): host runs the clock, monsters, items and damage; every phone moves
     its own employee (15 Hz) and sends actions (take/drop/door/swing/stun/lever/buy/route). ===== */
  function makeOvertime(sk) {
    const KEY = 'overtime', T = 12, HR = 30, FT = '"VT323","Space Mono",monospace', FB = '"Space Mono","IBM Plex Mono",monospace';
    const SV = Object.assign({ best: 0, runs: 0, sold: 0 }, QG.load(KEY, null) || {});
    const save = () => QG.save(KEY, SV);
    const F = (s, f, wt) => (wt || 400) + ' ' + Math.max(7, Math.round(s)) + 'px ' + (f || FT);
    const AMB = '#ff8a3d', AMB2 = '#ffb070', TERM = '#7dff9a';
    const hsh = (a, b, s) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
    const lerp = (a, b, t) => a + (b - a) * t;
    const vn2 = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(hsh(i, j, s), hsh(i + 1, j, s), u), lerp(hsh(i, j + 1, s), hsh(i + 1, j + 1, s), u), v); };
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const angD = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
    /* ---------- data ---------- */
    /* scrap: [name, min, max, weight lb, two-handed, shape, colour] */
    const SCRAP = [
      ['BRASS BELL', 30, 60, 12, 0, 'bell', '#d8a83a'], ['RUBBER DUCK', 8, 22, 2, 0, 'duck', '#ffd23a'], ['CASH REGISTER', 70, 140, 48, 1, 'reg', '#7a8a9a'],
      ['GOLD CUP', 45, 90, 8, 0, 'cup', '#ffcf40'], ['V8 ENGINE', 60, 110, 70, 1, 'eng', '#6a6e78'], ['TOY ROBOT', 25, 55, 6, 0, 'bot', '#c0c8d8'],
      ['FANCY LAMP', 40, 85, 22, 1, 'lamp', '#e8c070'], ['OLD PHONE', 15, 35, 4, 0, 'phone', '#3a3a44'], ['COFFEE MUG', 6, 18, 2, 0, 'mug', '#e8e0d0'],
      ['CLOWN HORN', 18, 40, 3, 0, 'horn', '#e85a4a'], ['PICKLE JAR', 10, 28, 6, 0, 'jar', '#7ab04a'], ['STEERING WHEEL', 18, 40, 10, 0, 'wheel', '#2a2a30'],
      ['GIFT BOX', 12, 60, 5, 0, 'gift', '#d84a8a'], ['LARGE AXLE', 30, 60, 30, 1, 'axle', '#8a8e98'], ['HAIR DRYER', 14, 32, 3, 0, 'dryer', '#5ab0e0'],
      ['DENTURES', 25, 50, 1, 0, 'teeth', '#f8f0e0'], ['COMEDY MASK', 30, 70, 4, 0, 'mask', '#f0e8c8'], ['FLASK', 12, 30, 3, 0, 'flask', '#a8b8c0'],
      ['GREGSNAP PHONE', 90, 160, 2, 0, 'gphone', '#7b4fd6'], ['TEA KETTLE', 18, 40, 7, 0, 'kettle', '#d05a3a'], ['PLASTIC FISH', 8, 20, 2, 0, 'fish', '#ff8a5a'],
    ];
    const TOOL = {
      flash: { n: 'FLASHLIGHT', cost: 15, w: 5, range: 7.5, cone: 0.5, bat: 160 }, pro: { n: 'PRO-FLASHLIGHT', cost: 25, w: 5, range: 11, cone: 0.42, bat: 300 },
      shovel: { n: 'SHOVEL', cost: 30, w: 8 }, stun: { n: 'STUN FLASH', cost: 40, w: 4 },
    };
    const SHOPK = ['flash', 'pro', 'shovel', 'stun'];
    const MOONS = [
      { id: 'rust', n: '41-RUST FLATS', risk: 'C', mult: 1.0, power: 5, cost: 0, wx: ['CLEAR', 'CLEAR', 'DUST'], sky: '#e8905a', gr: ['#b8784a', '#a86a3e', '#c88a58'], rock: '#7a4a32', tree: 'dead', style: 'factory' },
      { id: 'mire', n: '22-MIREWOOD', risk: 'B', mult: 1.45, power: 8, cost: 0, wx: ['RAIN', 'CLEAR', 'FOG', 'RAIN'], sky: '#6a8a7a', gr: ['#3e5a34', '#34502c', '#4a6a3e'], rock: '#4a5048', tree: 'pine', style: 'mansion' },
      { id: 'ash', n: '9-CINDERWORKS', risk: 'A', mult: 2.1, power: 12, cost: 80, wx: ['CLEAR', 'FOG', 'ECLIPSE'], sky: '#8a3a2a', gr: ['#2e2628', '#262022', '#3a3032'], rock: '#1e1a1c', tree: 'spire', style: 'factory' },
    ];
    const MON = {
      snatch: { n: 'SNATCHER', hp: 3, sp: 2.6, cost: 1 }, crawl: { n: 'CRAWLER', hp: 4, sp: 2.2, cost: 2 }, lurk: { n: 'LURKER', hp: 3, sp: 3.4, cost: 3 },
      manq: { n: 'MANNEQUIN', hp: 99, sp: 9, cost: 3 }, leech: { n: 'CEILING LEECH', hp: 2, sp: 1.6, cost: 1 }, hound: { n: 'HOUND', hp: 5, sp: 5.6, cost: 0 },
    };
    const SUITS = ['#e8742a', '#e8742a', '#e8742a', '#e8742a'], STRIPE = ['#ffe14a', '#5ad0ff', '#ff5a8a', '#8aff6a'];
    const RANDN = ['DALE', 'MARTY', 'JUNE', 'OTIS', 'PEARL', 'HANK', 'VERA', 'GUS'];
    /* ---------- state ---------- */
    const G = { scr: 'title', t: 0, keys: new Set(), kb: false, stick: null, aim: null, mouse: null, toast: null, cache: new Map(), mb: [], shake: 0, flash: 0, hurt: 0, term: 'main', scanT: 0, scans: [], fx: [], rain: [], msg: [], camX: 0, camY: 0 };
    let RUN = null, DAY = null, MAPS = null, me = null, players = [], items = [], mons = [], doors = [], mines = [], turrets = [], net = null, idc = 1, self = null;
    const isHost = () => !net || net.host;
    function newRun() { return { credits: 60, quota: 130, cycle: 0, days: 3, moon: 0, sold: 0, stash: [], shipItems: [], made: 0, total: 0, weather: 'CLEAR', day: 1 }; }
    /* ---------- facility generator ---------- */
    function genIn(seed, moon) {
      const R = mulberry(seed | 0), W = 48, H = 48, g = new Uint8Array(W * H), style = moon.style;
      const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : g[y * W + x];
      const set = (x, y, v) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1) g[y * W + x] = v; };
      const rooms = [];
      for (let k = 0; k < 400 && rooms.length < 13; k++) {
        const w = 5 + (R() * 7 | 0), h = 4 + (R() * 6 | 0), x = 2 + (R() * (W - w - 4) | 0), y = 2 + (R() * (H - h - 4) | 0);
        if (rooms.some(r => x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y)) continue;
        rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1), i: rooms.length });
        for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) set(xx, yy, 1);
      }
      /* the entrance room is the lowest one */
      rooms.sort((a, b) => (b.y + b.h) - (a.y + a.h)); rooms.forEach((r, i) => r.i = i);
      const carve = (x0, y0, x1, y1) => { let x = x0, y = y0; const hz = R() < 0.5; const stepX = () => { while (x !== x1) { set(x, y, 1); set(x, y + 1, 1); x += Math.sign(x1 - x); } }; const stepY = () => { while (y !== y1) { set(x, y, 1); set(x + 1, y, 1); y += Math.sign(y1 - y); } }; if (hz) { stepX(); stepY(); } else { stepY(); stepX(); } set(x, y, 1); set(x + 1, y, 1); set(x, y + 1, 1); };
      const inT = [0], out = rooms.slice(1).map(r => r.i), links = [];
      while (out.length) { let best = null; for (const a of inT) for (const b of out) { const d = Math.abs(rooms[a].cx - rooms[b].cx) + Math.abs(rooms[a].cy - rooms[b].cy); if (!best || d < best[2]) best = [a, b, d]; } links.push(best); inT.push(best[1]); out.splice(out.indexOf(best[1]), 1); }
      for (let k = 0; k < 3; k++) { const a = R() * rooms.length | 0, b = R() * rooms.length | 0; if (a !== b) links.push([a, b, 0]); }
      for (const [a, b] of links) carve(rooms[a].cx, rooms[a].cy, rooms[b].cx, rooms[b].cy);
      /* BFS distances from the entrance */
      const ent = rooms[0], entr = { x: ent.cx + 0.5, y: ent.y + ent.h - 0.6 };
      const D = new Int16Array(W * H).fill(-1), q = [Math.floor(entr.y) * W + Math.floor(entr.x)]; D[q[0]] = 0;
      for (let i = 0; i < q.length; i++) { const k = q[i]; for (const n of [k - 1, k + 1, k - W, k + W]) if (g[n] && D[n] < 0) { D[n] = D[k] + 1; q.push(n); } }
      rooms.forEach(r => r.d = D[r.cy * W + r.cx]);
      const far = rooms.slice().sort((a, b) => b.d - a.d)[0], fire = { x: far.cx + 0.5, y: far.y + 0.6 };
      /* doors at 2-wide chokepoints in corridors */
      const doors = [], used = new Set();
      const inRoom = (x, y) => rooms.some(r => x >= r.x - 1 && x <= r.x + r.w && y >= r.y - 1 && y <= r.y + r.h);
      const cand = [];
      for (let y = 2; y < H - 3; y++) for (let x = 2; x < W - 3; x++) {
        if (inRoom(x, y)) continue;
        if (at(x, y) && at(x + 1, y) && !at(x - 1, y) && !at(x + 2, y) && at(x, y - 1) && at(x, y + 1) && at(x + 1, y - 1) && at(x + 1, y + 1)) cand.push({ x, y, v: 0 });
        if (at(x, y) && at(x, y + 1) && !at(x, y - 1) && !at(x, y + 2) && at(x - 1, y) && at(x + 1, y) && at(x - 1, y + 1) && at(x + 1, y + 1)) cand.push({ x, y, v: 1 });
      }
      for (const c of shufR(cand, R)) { if (doors.length >= 7) break; if (doors.some(d => Math.abs(d.x - c.x) + Math.abs(d.y - c.y) < 7)) continue; if (Math.abs(c.x - entr.x) + Math.abs(c.y - entr.y) < 5) continue; doors.push({ id: doors.length, x: c.x, y: c.y, v: c.v, open: R() < 0.35, t: 0 }); }
      /* furniture + decor per room */
      const deco = [], lamps = [], vents = [], spots = [];
      for (const r of rooms) {
        const big = r.w * r.h > 40;
        if (r !== ent && R() < (style === 'mansion' ? 0.55 : 0.45)) lamps.push({ x: r.cx + 0.5, y: r.cy + 0.5, r: 3.5 + Math.min(r.w, r.h) * 0.35, fl: R() < 0.35, c: style === 'mansion' ? '#ffd890' : '#d8f0ff', ph: R() * 10 });
        for (let k = 0; k < (big ? 4 : 2); k++) {
          const x = r.x + 1 + (R() * (r.w - 2) | 0), y = r.y + 1 + (R() * (r.h - 2) | 0);
          if (Math.abs(x - r.cx) < 1 && Math.abs(y - r.cy) < 1) continue;
          if (r === ent && y > r.y + r.h - 3) continue;
          if (at(x, y) === 1 && at(x - 1, y) && at(x + 1, y) && at(x, y - 1) && at(x, y + 1)) { set(x, y, 2); deco.push({ k: style === 'mansion' ? pick2(R, ['table', 'shelf', 'plant', 'chest']) : pick2(R, ['crate', 'crate', 'barrel', 'machine']), x, y, s: R() }); }
        }
        for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (at(x, y) === 1) spots.push({ x, y, r: r.i });
        if (style === 'mansion' && R() < 0.6) deco.push({ k: 'rug', x: r.x + 1, y: r.y + 1, w: r.w - 2, h: r.h - 2, c: pick2(R, ['#6a2a2a', '#2a3a5a', '#4a3a2a']) });
        if (r.i > 1 && R() < 0.5) vents.push({ x: r.x + 0.5 + (R() * r.w | 0), y: r.y + 0.5 + (R() * r.h | 0), r: r.i });
      }
      for (let k = 0; k < 60; k++) { const x = 1 + (R() * (W - 2) | 0), y = 1 + (R() * (H - 2) | 0); if (at(x, y) === 1 && !inRoom(x, y)) { if (R() < 0.3) lamps.push({ x: x + 0.5, y: y + 0.5, r: 2.4, fl: true, c: '#ff4a3a', ph: R() * 10, em: 1 }); else deco.push({ k: 'puddle', x, y, s: R() }); } }
      if (!vents.length) vents.push({ x: far.cx + 0.5, y: far.cy + 0.5, r: far.i });
      const leech = []; for (let k = 0; k < 80 && leech.length < 5; k++) { const x = 1 + (R() * (W - 2) | 0), y = 1 + (R() * (H - 2) | 0); if (at(x, y) === 1 && !inRoom(x, y) && Math.hypot(x - entr.x, y - entr.y) > 8) leech.push({ x: x + 0.5, y: y + 0.5 }); }
      return { W, H, g, rooms, entr, fire, doors, deco, lamps, vents, spots, leech, style, D };
    }
    function pick2(R, a) { return a[R() * a.length | 0]; }
    function shufR(a, R) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
    /* ---------- outside generator ---------- */
    function genOut(seed, moon) {
      const R = mulberry((seed ^ 0x5a5a) | 0), W = 56, H = 40, g = new Uint8Array(W * H).fill(1);
      const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) g[y * W + x] = v; };
      for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const e = Math.min(x, y, W - 1 - x, H - 1 - y) + hsh(x, y, seed) * 1.6; if (e < 2) set(x, y, 0); }
      const ship = { x0: 4, y0: 16, x1: 13, y1: 23 };
      for (let y = ship.y0; y <= ship.y1; y++) for (let x = ship.x0; x <= ship.x1; x++) set(x, y, (x === ship.x0 || x === ship.x1 || y === ship.y0 || y === ship.y1) ? 3 : 4);
      set(ship.x1, 19, 4); set(ship.x1, 20, 4);
      ship.door = { x: ship.x1 + 0.5, y: 20 }; ship.term = { x: ship.x0 + 1.5, y: ship.y0 + 1.5 }; ship.lever = { x: ship.x0 + 4.5, y: ship.y0 + 1.5 }; ship.charge = { x: ship.x0 + 1.5, y: ship.y1 - 1.5 };
      const fac = { x0: 40, y0: 9, x1: 53, y1: 27 };
      for (let y = fac.y0; y <= fac.y1; y++) for (let x = fac.x0; x <= fac.x1; x++) set(x, y, 0);
      const mainDoor = { x: fac.x0 - 0.5, y: 18.5 }; set(fac.x0, 18, 5); set(fac.x0, 19, 5);
      const hatch = { x: 24 + (R() * 10 | 0) + 0.5, y: R() < 0.5 ? 5.5 : 34.5 };
      const deco = [];
      for (let k = 0; k < 140; k++) {
        const x = 2 + (R() * (W - 4) | 0), y = 2 + (R() * (H - 4) | 0);
        if (x > ship.x0 - 2 && x < ship.x1 + 3 && y > ship.y0 - 2 && y < ship.y1 + 2) continue;
        if (x > fac.x0 - 4 && y > fac.y0 - 2 && y < fac.y1 + 2) continue;
        if (Math.abs(y - 19.5) < 2.5 && x > ship.x1 && x < fac.x0) continue;
        if (Math.hypot(x - hatch.x, y - hatch.y) < 3) continue;
        if (g[y * W + x] !== 1) continue;
        const r = R();
        if (r < 0.22) { set(x, y, 6); deco.push({ k: 'rock', x, y, s: R() }); }
        else if (r < 0.36) { set(x, y, 6); deco.push({ k: moon.tree, x, y, s: R() }); }
        else if (r < 0.6) deco.push({ k: 'tuft', x: x + R(), y: y + R(), s: R() });
        else if (r < 0.7) deco.push({ k: 'pool', x, y, s: R() });
      }
      return { W, H, g, ship, fac, mainDoor, hatch, deco };
    }
    /* walkable / see-through tests for an area: interior 'i', outside 'o' */
    const mapOf = a => a === 'i' ? MAPS.i : MAPS.o;
    function walk(a, x, y) {
      const M = mapOf(a); if (x < 0 || y < 0 || x >= M.W || y >= M.H) return false;
      const v = M.g[y * M.W + x];
      if (a === 'i') { if (v !== 1) return false; for (const d of doors) if (!d.open && (d.v ? (x === d.x && (y === d.y || y === d.y + 1)) : (y === d.y && (x === d.x || x === d.x + 1)))) return false; return true; }
      return v === 1 || v === 4 || v === 5;
    }
    function clear(a, x, y) {
      const M = mapOf(a); if (x < 0 || y < 0 || x >= M.W || y >= M.H) return false;
      const v = M.g[y * M.W + x];
      if (a === 'i') { if (v === 0) return false; for (const d of doors) if (!d.open && (d.v ? (x === d.x && (y === d.y || y === d.y + 1)) : (y === d.y && (x === d.x || x === d.x + 1)))) return false; return true; }
      return v !== 0 && v !== 3;
    }
    /* grid DDA line of sight */
    function los(a, x0, y0, x1, y1) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), n = Math.ceil(L * 3);
      for (let i = 1; i < n; i++) { const t = i / n; if (!clear(a, Math.floor(x0 + dx * t), Math.floor(y0 + dy * t))) return false; }
      return true;
    }
    function ray(a, x, y, ang, maxR) {
      const dx = Math.cos(ang), dy = Math.sin(ang); let mx = Math.floor(x), my = Math.floor(y);
      const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, tdx = Math.abs(1 / (dx || 1e-9)), tdy = Math.abs(1 / (dy || 1e-9));
      let tx = (dx > 0 ? mx + 1 - x : x - mx) * tdx, ty = (dy > 0 ? my + 1 - y : y - my) * tdy, d = 0;
      while (d < maxR) { if (tx < ty) { d = tx; tx += tdx; mx += sx; } else { d = ty; ty += tdy; my += sy; } if (!clear(a, mx, my)) return Math.min(d, maxR); }
      return maxR;
    }
    /* circle-vs-grid movement */
    function moveC(o, dx, dy, r, area) {
      const tryAx = (nx, ny) => { for (let yy = Math.floor(ny - r); yy <= Math.floor(ny + r); yy++) for (let xx = Math.floor(nx - r); xx <= Math.floor(nx + r); xx++) { if (walk(area, xx, yy)) continue; const cx = clamp(nx, xx, xx + 1), cy = clamp(ny, yy, yy + 1); if ((nx - cx) ** 2 + (ny - cy) ** 2 < r * r) return false; } return true; };
      const st = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.2) || 1;
      for (let i = 0; i < st; i++) { if (tryAx(o.x + dx / st, o.y)) o.x += dx / st; if (tryAx(o.x, o.y + dy / st)) o.y += dy / st; }
    }
    /* ---------- run + day lifecycle ---------- */
    const inShip = o => MAPS && o.a === 'o' && o.x > MAPS.o.ship.x0 + 1 && o.x < MAPS.o.ship.x1 && o.y > MAPS.o.ship.y0 + 1 && o.y < MAPS.o.ship.y1;
    const hour = () => DAY ? 8 + DAY.clock / HR : 8;
    function newPlayer(pid, name, ci) { return { pid, name, ci, x: 6 + ci, y: 20.5, a: 'o', f: 0, hp: 100, sta: 1, dead: 0, inv: [null, null, null, null], sel: 0, light: true, noise: 0, lastS: 0, why: '', leech: 0 }; }
    function beginRun(data, myId) {
      RUN = data.run; players = data.list.map(([pid, nm, ci]) => newPlayer(pid, nm, ci)); me = players.find(p => p.pid === myId) || players[0];
      G.scr = 'orbit'; G.term = 'main'; MAPS = null; DAY = null; items = []; mons = []; G.res = null; G.fired = null;
      G.say = ['WELCOME TO GREGCORP, ' + (players.length > 1 ? 'CREW' : me.name) + '.', 'QUOTA: $' + RUN.quota + ' IN ' + RUN.days + ' DAYS.', 'PICK A MOON, THEN PULL THE LEVER.'];
    }
    function soloStart() { net = null; const run = newRun(); run.stash = ['flash']; beginRun({ run, list: [['me', 'EMPLOYEE', 0]] }, 'me'); }
    function stop() { if (window.__mpGame === self) window.__mpGame = null; net = null; G.scr = 'title'; RUN = null; DAY = null; MAPS = null; items = []; mons = []; players = []; me = null; freeCaches(); }
    /* host: everything that changes the shared game goes through bc() */
    function bc(e) { applyE(e); if (net && net.host) NET.bcast({ k: 'E', n: net.n, e }); }
    function send(a) { if (!net || net.host) hostAct(me.pid, a); else NET.send({ k: 'a', n: net.n, a }); }
    function hostLand() {
      const mo = MOONS[RUN.moon], seed = (Math.random() * 1e9) | 0, wx = mo.wx[(Math.random() * mo.wx.length) | 0];
      bc({ t: 'land', seed, moon: RUN.moon, wx, ship: RUN.shipItems, stash: RUN.stash, run: Object.assign({}, RUN, { shipItems: [], stash: [] }) });
    }
    function applyLand(e) {
      const mo = MOONS[e.moon];
      RUN = Object.assign(RUN || {}, e.run); RUN.shipItems = e.ship || []; RUN.stash = [];
      MAPS = { i: genIn(e.seed, mo), o: genOut(e.seed, mo) }; doors = MAPS.i.doors;
      DAY = { seed: e.seed, moon: e.moon, mo, wx: e.wx, clock: 0, leaving: -1, spent: 0, nextSpawn: 1, hounds: 0, startVal: 0, over: false, ffT: 0, ff: {} };
      items = []; mons = []; G.fx = []; G.res = null; G.scans = [];
      const R = mulberry((e.seed ^ 0x1234) | 0), M = MAPS.i, n = Math.round(14 + mo.power * 1.3);
      const spots = M.spots.filter(s => s.r !== 0).sort((a, b) => M.D[b.y * M.W + b.x] - M.D[a.y * M.W + a.x]);
      for (let k = 0; k < n && spots.length; k++) {
        const s = spots[(Math.pow(R(), 0.7) * spots.length) | 0], si = R() < 0.03 ? 18 : (R() * SCRAP.length) | 0, S0 = SCRAP[si === 18 && R() < 0.7 ? 1 : si];
        const v = Math.round((S0[1] + R() * (S0[2] - S0[1])) * mo.mult);
        items.push({ id: 's' + k, k: 'scrap', s: SCRAP.indexOf(S0), v, x: s.x + 0.2 + R() * 0.6, y: s.y + 0.2 + R() * 0.6, a: 'i', h: null, m: null });
      }
      const S = MAPS.o.ship; let sx = S.x0 + 2.5, sy = S.y1 - 1.2;
      const putShip = (o, id) => { items.push(Object.assign({ id, x: sx, y: sy, a: 'o', h: null, m: null, old: 1 }, o)); sx += 0.9; if (sx > S.x1 - 1) { sx = S.x0 + 2.5; sy -= 0.9; } };
      (e.ship || []).forEach((o, i) => putShip(o, 'p' + i));
      (e.stash || []).forEach((k, i) => putShip({ k: 'tool', s: k, v: 0, bat: TOOL[k].bat || 0 }, 'b' + i));
      DAY.startVal = items.filter(i => i.old && i.k === 'scrap').reduce((a, i) => a + i.v, 0);
      mines = []; turrets = [];
      const nm = 2 + Math.round(mo.power / 2.5), cand = M.spots.filter(s => Math.hypot(s.x - M.entr.x, s.y - M.entr.y) > 7);
      for (let k = 0; k < nm && cand.length; k++) { const s = cand[(R() * cand.length) | 0]; mines.push({ id: k, x: s.x + 0.5, y: s.y + 0.5, on: null, boom: -1 }); }
      const nt = mo.power >= 12 ? 2 : mo.power >= 8 ? 1 : 0;
      for (let k = 0; k < nt; k++) { const r = M.rooms[1 + ((R() * (M.rooms.length - 1)) | 0)]; if (!r) continue; const cx = r.x + 0.6, cy = r.y + 0.6; turrets.push({ id: k, x: cx, y: cy, base: Math.atan2(r.cy - cy, r.cx - cx), aim: Math.atan2(r.cy - cy, r.cx - cx), tr: null, wind: 0, cd: 0, off: 0 }); }
      players.forEach(p => { p.a = 'o'; p.x = S.x0 + 3 + p.ci * 1.1; p.y = (S.y0 + S.y1) / 2 + 0.5; p.dead = 0; p.hp = 100; p.sta = 1; p.inv = [null, null, null, null]; p.sel = 0; p.leech = 0; p.why = ''; });
      G.scr = 'day'; G.camX = me.x; G.camY = me.y; G.rain = []; G.say = null;
      G.banner = { s: mo.n, sub: 'WEATHER: ' + e.wx + '   ·   SHIP LEAVES AT MIDNIGHT', t: 4.5 };
      sfx(80, 0.6, 0.06, 'sawtooth'); G.shake = 0.6;
    }
    function hostTakeoff(why) {
      if (!DAY || DAY.over) return; DAY.over = true;
      const alive = players.filter(p => !p.dead), safe = alive.filter(p => inShip(p));
      const lost = alive.filter(p => !inShip(p)).map(p => p.pid);
      const wiped = safe.length === 0;
      const keep = items.filter(i => (i.h == null && i.m == null && inShip(i)) || (i.h != null && safe.some(p => p.pid === i.h)));
      let ship = (wiped ? keep.filter(i => i.old) : keep).map(i => i.k === 'scrap' ? { k: 'scrap', s: i.s, v: i.v } : { k: 'tool', s: i.s, v: 0, bat: i.bat || 0 });
      const val = ship.filter(i => i.k === 'scrap').reduce((a, i) => a + i.v, 0);
      const run = Object.assign({}, RUN, { shipItems: ship, days: RUN.days - 1 });
      const res = { why: why || '', lost, wiped, haul: Math.max(0, val - DAY.startVal), total: val, dead: players.filter(p => p.dead).map(p => [p.pid, p.why]) };
      let dep = null;
      if (run.days <= 0) {
        const sold = val; run.sold += sold; run.credits += sold; run.shipItems = ship.filter(i => i.k !== 'scrap');
        if (run.sold >= run.quota) { const over = run.sold - run.quota; const bonus = Math.floor(over / 5 + 15 * Math.max(0, players.filter(p => !p.dead).length)); run.credits += Math.max(0, Math.floor(over / 5)); run.cycle++; run.quota = Math.round(run.quota + 100 * (1 + Math.pow(run.cycle, 1.2) * 0.45)); run.days = 3; dep = { ok: 1, sold, met: run.cycle, bonus: Math.floor(over / 5), next: run.quota }; run.sold = 0; }
        else dep = { ok: 0, sold, short: run.quota - run.sold, met: run.cycle };
      }
      bc({ t: 'off', run, res, dep });
    }
    function applyOff(e) {
      RUN = e.run; G.res = Object.assign({ t: 0 }, e.res); G.dep = e.dep; if (DAY) DAY.over = true;
      if (e.res.lost.includes(me.pid)) { me.dead = 1; me.why = 'LEFT BEHIND'; }
      G.shake = 1; sfx(60, 1.2, 0.07, 'sawtooth');
      if (e.dep && !e.dep.ok) { SV.best = Math.max(SV.best, e.dep.met); SV.runs++; save(); }
      if (e.dep && e.dep.ok) { SV.best = Math.max(SV.best, e.dep.met); save(); }
    }
    function toOrbit() { G.scr = G.dep && !G.dep.ok ? 'fired' : 'orbit'; G.firedT = 0; G.term = 'main'; MAPS = null; DAY = null; items = []; mons = []; G.res = null;
      G.say = G.dep ? (G.dep.ok ? ['QUOTA MET. GREGCORP IS PLEASED.', 'SOLD $' + G.dep.sold + '  ·  BONUS $' + G.dep.bonus, 'NEW QUOTA: $' + G.dep.next + ' IN 3 DAYS.'] : null) : ['DAY OVER. ' + RUN.days + ' DAY' + (RUN.days === 1 ? '' : 'S') + ' LEFT.', 'QUOTA $' + RUN.quota + '  ·  SOLD $' + RUN.sold, 'SCRAP ON SHIP WILL BE SOLD ON THE LAST DAY.'];
      G.dep = null; players.forEach(p => { p.dead = 0; p.hp = 100; }); }
    function applyE(e) {
      if (!e || typeof e !== 'object') return;
      if (e.t === 'land') applyLand(e);
      else if (e.t === 'off') applyOff(e);
      else if (e.t === 'orbit') toOrbit();
      else if (e.t === 'run') { RUN = Object.assign(RUN || {}, e.run); }
      else if (!DAY) return;
      else if (e.t === 'pk') { const it = items.find(i => i.id === e.id); if (!it) return; it.h = e.p; it.m = null; it.nest = it.nest && e.p ? (e.nest ? it.nest : null) : it.nest; const p = players.find(q => q.pid === e.p); if (p) { const sl = p === me ? (p.inv[p.sel] == null && !twoH(p) ? p.sel : p.inv.indexOf(null)) : p.inv.indexOf(null); if (sl >= 0) { p.inv[sl] = it.id; if (p === me) { p.sel = sl; if (it.k === 'scrap') toast(SCRAP[it.s][0] + '  $' + it.v); sfx(700, 0.05, 0.04, 'square'); } } } }
      else if (e.t === 'dr') { const it = items.find(i => i.id === e.id); if (!it) return; const p = players.find(q => q.pid === it.h); if (p) { const sl = p.inv.indexOf(it.id); if (sl >= 0) p.inv[sl] = null; } it.h = null; it.m = null; it.x = e.x; it.y = e.y; it.a = e.a; if (e.bat != null) it.bat = e.bat; }
      else if (e.t === 'add') { if (!items.some(i => i.id === e.it.id)) items.push(e.it); }
      else if (e.t === 'door') { const d = doors.find(q => q.id === e.id); if (d) { d.open = !!e.o; d.t = 0; if (near(d.x + 0.5, d.y + 0.5, 9)) sfx(e.o ? 180 : 120, 0.12, 0.04, 'square'); } }
      else if (e.t === 'hit') { const p = players.find(q => q.pid === e.p); if (p) { p.hp = e.hp; if (p === me) { G.hurt = Math.min(1, G.hurt + 0.6); G.shake = 0.5; buzz(40); sfx(140, 0.15, 0.06, 'square'); } } }
      else if (e.t === 'die') { const p = players.find(q => q.pid === e.p); if (p) { p.dead = 1; p.hp = 0; p.why = e.why; p.inv = [null, null, null, null]; items.forEach(i => { if (i.h === p.pid) { i.h = null; i.x = p.x + (Math.random() - 0.5) * 0.6; i.y = p.y + (Math.random() - 0.5) * 0.6; i.a = p.a; } }); if (p === me) { G.shake = 1; G.hurt = 1; sfx(70, 0.8, 0.07, 'sawtooth'); try { JING('over'); } catch (_) {} } else toast(p.name + ' IS DEAD'); } }
      else if (e.t === 'boom') { const m = mines.find(q => q.id === e.id); if (m) m.boom = 0; boomFx(e.x, e.y, e.a); }
      else if (e.t === 'stun') { G.fx.push({ k: 'flashb', x: e.x, y: e.y, a: e.a, t: 0 }); if (me.a === e.a && Math.hypot(me.x - e.x, me.y - e.y) < 5) G.flash = 1; sfx(1400, 0.25, 0.05, 'square'); }
      else if (e.t === 'snd') { if (me.a === e.a && Math.hypot(me.x - e.x, me.y - e.y) < (e.r || 10)) sfx(e.f || 400, e.d || 0.1, e.v || 0.04, e.w || 'square'); }
      else if (e.t === 'leave') { DAY.leaving = e.at; toast('SHIP IS TAKING OFF!'); }
      else if (e.t === 'chat') { const p = players.find(q => q.pid === e.p); if (p) { p.say = String(e.s).slice(0, 24); p.sayT = 3; } }
    }
    const near = (x, y, r) => me && Math.hypot(me.x - x, me.y - y) < r;
    const twoH = p => { const id = p.inv[p.sel]; const it = id && items.find(i => i.id === id); return !!(it && it.k === 'scrap' && SCRAP[it.s][4]); };
    const heldIt = p => { const id = p.inv[p.sel]; return id ? items.find(i => i.id === id) : null; };
    const lightOf = p => { const it = heldIt(p); if (it && it.k === 'tool' && (it.s === 'flash' || it.s === 'pro') && p.light && (it.bat == null || it.bat > 0)) return TOOL[it.s]; for (const id of p.inv) { const q = id && items.find(i => i.id === id); if (q && q.k === 'tool' && (q.s === 'flash' || q.s === 'pro') && p.light && (q.bat == null || q.bat > 0) && !twoH(p)) return { range: TOOL[q.s].range * 0.55, cone: TOOL[q.s].cone * 1.3, dim: 1 }; } return null; };
    function boomFx(x, y, a) { for (let i = 0; i < 26; i++) { const an = Math.random() * TAU, v = 2 + Math.random() * 6; G.fx.push({ k: 'p', x, y, a, vx: Math.cos(an) * v, vy: Math.sin(an) * v, t: 0, life: 0.4 + Math.random() * 0.5, c: i % 3 ? '#ff9a3a' : '#ffe08a' }); } G.fx.push({ k: 'ring', x, y, a, t: 0 }); if (me.a === a && Math.hypot(me.x - x, me.y - y) < 12) { G.shake = 1; sfx(60, 0.5, 0.08, 'sawtooth'); } }
    /* host: player actions */
    function hostAct(pid, a) {
      const p = players.find(q => q.pid === pid); if (!p || !a || typeof a !== 'object') return;
      if (a.k === 'route' && G.scr === 'orbit' && (pid === 'h' || !net) ) { const m = MOONS[a.m | 0]; if (!m || RUN.moon === (a.m | 0)) return; if (RUN.credits < m.cost) return; RUN.credits -= m.cost; RUN.moon = a.m | 0; bc({ t: 'run', run: { moon: RUN.moon, credits: RUN.credits } }); return; }
      if (a.k === 'buy') { const T0 = TOOL[a.s]; if (!T0 || RUN.credits < T0.cost) return; RUN.credits -= T0.cost; if (DAY && !DAY.over) { const S = MAPS.o.ship, it = { id: 'b' + (idc++) + pid, k: 'tool', s: a.s, v: 0, bat: T0.bat || 0, x: S.x0 + 2 + Math.random() * 3, y: S.y0 + 2.5 + Math.random() * 2, a: 'o', h: null, m: null }; bc({ t: 'add', it }); bc({ t: 'snd', a: 'o', x: it.x, y: it.y, r: 20, f: 900, d: 0.2 }); } else RUN.stash.push(a.s); bc({ t: 'run', run: { credits: RUN.credits, stash: RUN.stash } }); return; }
      if (a.k === 'lever') { if (G.scr === 'orbit') { if (!net || net.host) hostLand(); } else if (DAY && !DAY.over && DAY.leaving < 0) bc({ t: 'leave', at: DAY.clock + 4 }); return; }
      if (!DAY || DAY.over || p.dead) return;
      if (a.k === 'take') { if (typeof a.x === 'number' && typeof a.y === 'number' && (a.a === 'i' || a.a === 'o') && pid !== (me && me.pid)) { p.x = a.x; p.y = a.y; p.a = a.a; } const it = items.find(i => i.id === a.id); if (!it || it.h != null || it.m != null || it.a !== p.a || Math.hypot(it.x - p.x, it.y - p.y) > 1.8) return; if (p.inv.indexOf(null) < 0 || twoH(p)) return; const wasNest = it.nest; bc({ t: 'pk', id: it.id, p: pid }); if (wasNest) { const sn = mons.find(m => m.id === wasNest); if (sn && Math.hypot(sn.x - p.x, sn.y - p.y) < 9) { sn.st = 'angry'; sn.tm = 16; sn.tgt = pid; } it.nest = null; } return; }
      if (a.k === 'drop') { const it = items.find(i => i.id === a.id); if (!it || it.h !== pid) return; bc({ t: 'dr', id: it.id, x: +a.x || p.x, y: +a.y || p.y, a: p.a, bat: a.bat }); hear(p.a, p.x, p.y, 4); return; }
      if (a.k === 'door') { const d = doors.find(q => q.id === a.id); if (!d) return; bc({ t: 'door', id: d.id, o: d.open ? 0 : 1 }); hear('i', d.x, d.y, 8); return; }
      if (a.k === 'swing') { const x = +a.x, y = +a.y, f = +a.f; bc({ t: 'snd', a: p.a, x, y, r: 10, f: 200, d: 0.08, w: 'triangle' }); for (const m of mons) { if (m.a !== p.a || m.dead) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < 1.5 && Math.abs(angD(Math.atan2(m.y - y, m.x - x), f)) < 1.0 && m.st !== 'ceil') { hurtMon(m, 1, pid, f); } } for (const t of turrets) if (p.a === 'i' && Math.hypot(t.x - x, t.y - y) < 1.5) t.off = 6; for (const q of players) if (q !== p && q.leech && q.a === p.a && Math.hypot(q.x - x, q.y - y) < 1.6) { const L = mons.find(m => m.id === q.leech); if (L) unleech(L, q); } hear(p.a, x, y, 6); return; }
      if (a.k === 'stun') { const it = items.find(i => i.id === a.id); if (!it || it.h !== pid) return; const sl = p.inv.indexOf(it.id); if (sl >= 0) p.inv[sl] = null; items.splice(items.indexOf(it), 1); bc({ t: 'dr', id: it.id, x: -99, y: -99, a: 'x' }); const x = +a.x, y = +a.y; setTimeout(() => { bc({ t: 'stun', x, y, a: p.a }); for (const m of mons) if (m.a === p.a && Math.hypot(m.x - x, m.y - y) < 4.5 && los(p.a, x, y, m.x, m.y)) { m.stun = 5.5; if (m.t === 'hound' || m.t === 'crawl') m.st = 'wander'; } }, 600); return; }
      if (a.k === 'noise') { hear(p.a, p.x, p.y, clamp(+a.r || 6, 2, 12)); return; }
      if (a.k === 'horn') { bc({ t: 'snd', a: p.a, x: p.x, y: p.y, r: 14, f: 520, d: 0.25, w: 'sawtooth' }); hear(p.a, p.x, p.y, 13); return; }
      if (a.k === 'shake') { if (p.leech) { const L = mons.find(m => m.id === p.leech); if (L) { L.grip -= 1; if (L.grip <= 0) unleech(L, p); } } return; }
      if (a.k === 'chat') { bc({ t: 'chat', p: pid, s: String(a.s || '').slice(0, 24) }); return; }
    }
    function hurtMon(m, d, pid, f) {
      if (m.t === 'manq') return;
      m.hp -= d; m.stun = Math.max(m.stun || 0, 0.5); m.x += Math.cos(f) * 0.3; m.y += Math.sin(f) * 0.3;
      bc({ t: 'snd', a: m.a, x: m.x, y: m.y, r: 10, f: 260, d: 0.1 });
      if (m.t === 'snatch') { m.st = 'angry'; m.tm = 16; m.tgt = pid; }
      if (m.t === 'leech' && m.on) { const p = players.find(q => q.pid === m.on); if (p) unleech(m, p); }
      if (m.hp <= 0) { m.dead = 1; if (m.carry) { const it = items.find(i => i.id === m.carry); if (it) bc({ t: 'dr', id: it.id, x: m.x, y: m.y, a: m.a }); } bc({ t: 'snd', a: m.a, x: m.x, y: m.y, r: 12, f: 90, d: 0.4, w: 'sawtooth' }); }
    }
    function unleech(L, p) { p.leech = 0; L.on = null; L.st = 'crawl'; L.tm = 6; L.x = p.x + 0.6; L.y = p.y; }
    function hurtP(p, d, why) {
      if (p.dead || !DAY || DAY.over) return; p.hp = Math.max(0, p.hp - d);
      if (p.hp <= 0) { p.dead = 1; p.why = why; if (p.leech) { const L = mons.find(m => m.id === p.leech); if (L) unleech(L, p); } bc({ t: 'die', p: p.pid, why }); }
      else bc({ t: 'hit', p: p.pid, hp: p.hp });
    }
    /* sound for the blind hounds */
    function hear(a, x, y, r) { if (a !== 'o') return; for (const m of mons) if (m.t === 'hound' && !m.dead && Math.hypot(m.x - x, m.y - y) < r * 1.4) { m.st = 'hunt'; m.gx = x; m.gy = y; m.tm = 4; } }
    /* ---------- monster brains (host only) ---------- */
    function bfsFrom(a, gx, gy) {
      const M = mapOf(a), W = M.W, D = new Int16Array(M.W * M.H).fill(-1), q = [];
      const k0 = Math.floor(gy) * W + Math.floor(gx); if (k0 < 0 || k0 >= D.length) return D; D[k0] = 0; q.push(k0);
      for (let i = 0; i < q.length; i++) { const k = q[i], x = k % W, y = (k / W) | 0; if (D[k] > 60) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, n = ny * W + nx; if (nx < 0 || ny < 0 || nx >= W || ny >= M.H || D[n] >= 0 || !walkM(a, nx, ny)) continue; D[n] = D[k] + 1; q.push(n); } }
      return D;
    }
    const walkM = (a, x, y) => { const M = mapOf(a), v = M.g[y * M.W + x]; return a === 'i' ? v === 1 : (v === 1 || v === 4); };
    /* move toward lower distance on a BFS field; monsters push doors open */
    function stepFF(m, D, sp, dt) {
      const M = mapOf(m.a), W = M.W, cx = Math.floor(m.x), cy = Math.floor(m.y), k = cy * W + cx;
      let best = null, bd = D[k] < 0 ? 9999 : D[k];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = cx + dx, ny = cy + dy, n = ny * W + nx; if (nx < 0 || ny < 0 || nx >= W || ny >= M.H) continue;
        if (D[n] < 0 || D[n] >= bd) continue; if (dx && dy && (D[cy * W + nx] < 0 || D[ny * W + cx] < 0)) continue;
        bd = D[n]; best = [nx + 0.5, ny + 0.5];
      }
      let tx, ty; if (best) { tx = best[0]; ty = best[1]; } else if (D[k] === 0) return true; else { tx = cx + 0.5; ty = cy + 0.5; }
      const dx = tx - m.x, dy = ty - m.y, L = Math.hypot(dx, dy) || 1;
      if (m.a === 'i') for (const d of doors) if (!d.open && Math.hypot(m.x - (d.x + (d.v ? 0.5 : 1)), m.y - (d.y + (d.v ? 1 : 0.5))) < 1.3) bc({ t: 'door', id: d.id, o: 1 });
      m.f = Math.atan2(dy, dx); moveC(m, dx / L * Math.min(L, sp * dt), dy / L * Math.min(L, sp * dt), 0.3, m.a);
      return false;
    }
    function ffFor(m, key, gx, gy) { if (!m.ff || m.ffk !== key || m.ffT <= 0) { m.ff = bfsFrom(m.a, gx, gy); m.ffk = key; m.ffT = 0.5; } return m.ff; }
    const seenBy = (m, range, cone) => players.some(p => !p.dead && p.a === m.a && Math.hypot(p.x - m.x, p.y - m.y) < range && Math.abs(angD(Math.atan2(m.y - p.y, m.x - p.x), p.f)) < cone && los(m.a, p.x, p.y, m.x, m.y));
    function nearestP(m, maxD, needLos) { let b = null, bd = maxD; for (const p of players) { if (p.dead || p.a !== m.a) continue; const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < bd && (!needLos || los(m.a, m.x, m.y, p.x, p.y))) { bd = d; b = p; } } return b; }
    function spawnMon(t, a, x, y) { const m = { id: 'm' + (idc++), t, a, x, y, f: 0, hp: MON[t].hp, st: t === 'leech' ? 'ceil' : 'wander', tm: 0, stun: 0, cd: 0, ffT: 0, nest: { x, y }, grip: 0, anger: 0, near: 0, gx: x, gy: y }; mons.push(m); return m; }
    function hostSpawns() {
      const mo = DAY.mo, h = hour(), M = MAPS.i;
      if (h >= DAY.nextSpawn + 8 || DAY.clock < 0.1) {
        DAY.nextSpawn = Math.floor(h - 8) + 2;
        const budget = DAY.clock < 0.1 ? Math.ceil(mo.power * 0.4) : Math.ceil(mo.power * 0.22);
        let left = Math.min(budget, mo.power - DAY.spent);
        const pool = ['snatch', 'snatch', 'crawl', 'lurk', 'manq', 'leech', 'crawl', 'leech'];
        for (let k = 0; k < 8 && left > 0; k++) {
          const t = pool[(Math.random() * pool.length) | 0], c = MON[t].cost; if (c > left) continue;
          if (t === 'manq' && (mo.power < 8 || mons.some(m => m.t === 'manq'))) continue;
          if (t === 'lurk' && mons.some(m => m.t === 'lurk')) continue;
          if (t === 'leech') { const s = M.leech[(Math.random() * M.leech.length) | 0]; if (!s || players.some(p => p.a === 'i' && Math.hypot(p.x - s.x, p.y - s.y) < 6)) continue; const m = spawnMon('leech', 'i', s.x, s.y); m.grip = 0; }
          else { const v = M.vents.filter(v0 => !players.some(p => p.a === 'i' && Math.hypot(p.x - v0.x, p.y - v0.y) < 7)); const s = v[(Math.random() * v.length) | 0] || M.vents[0]; spawnMon(t, 'i', s.x, s.y); }
          left -= c; DAY.spent += c;
        }
      }
      const night = DAY.wx === 'ECLIPSE' ? 1 : h >= 17;
      const want = !night ? 0 : 1 + Math.floor((Math.max(17, h) - 17) / (mo.power >= 12 ? 1.5 : 2.5));
      if (mons.filter(m => m.t === 'hound' && !m.dead).length < Math.min(want, 4) && DAY.hounds < 7) {
        const O = MAPS.o, side = Math.random() < 0.5; const x = side ? 30 + Math.random() * 8 : 20 + Math.random() * 15, y = Math.random() < 0.5 ? 3.5 : O.H - 3.5;
        if (walk('o', Math.floor(x), Math.floor(y))) { spawnMon('hound', 'o', x, y); DAY.hounds++; }
      }
    }
    function monTick(m, dt) {
      if (m.dead) return;
      m.cd = Math.max(0, m.cd - dt); m.ffT -= dt; if (m.stun > 0) { m.stun -= dt; return; }
      const sp = MON[m.t].sp;
      if (m.t === 'snatch') {
        if (m.st === 'angry') {
          m.tm -= dt; const p = players.find(q => q.pid === m.tgt && !q.dead && q.a === 'i') || nearestP(m, 10);
          if (!p || m.tm <= 0) { m.st = 'wander'; return; }
          stepFF(m, ffFor(m, 'p' + p.pid + Math.floor(p.x) + ',' + Math.floor(p.y), p.x, p.y), 3.8, dt);
          if (Math.hypot(p.x - m.x, p.y - m.y) < 0.75 && m.cd <= 0) { m.cd = 1; hurtP(p, 22, 'BITTEN BY A SNATCHER'); bc({ t: 'snd', a: 'i', x: m.x, y: m.y, r: 9, f: 900, d: 0.06 }); }
          return;
        }
        if (m.st === 'wander' || m.st === 'guard') {
          const p = nearestP(m, 3.2, true); if (p && Math.hypot(m.nest.x - m.x, m.nest.y - m.y) < 4) { m.st = 'guard'; m.f = Math.atan2(p.y - m.y, p.x - m.x); if (Math.random() < dt * 1.5) bc({ t: 'snd', a: 'i', x: m.x, y: m.y, r: 7, f: 1100 + Math.random() * 300, d: 0.05 }); return; }
          m.st = 'wander'; m.tm -= dt;
          if (m.tm <= 0) { m.tm = 2; let best = null, bd = 18; for (const it of items) { if (it.a !== 'i' || it.h != null || it.m != null || it.nest || it.k !== 'scrap') continue; const d = Math.hypot(it.x - m.x, it.y - m.y); if (d < bd) { bd = d; best = it; } } if (best) { m.st = 'fetch'; m.goal = best.id; return; } }
          const D = ffFor(m, 'w' + Math.floor(m.gx) + ',' + Math.floor(m.gy), m.gx, m.gy); if (stepFF(m, D, sp * 0.6, dt) || Math.random() < dt * 0.1) { const s = MAPS.i.spots[(Math.random() * MAPS.i.spots.length) | 0]; m.gx = s.x + 0.5; m.gy = s.y + 0.5; }
        } else if (m.st === 'fetch') {
          const it = items.find(i => i.id === m.goal); if (!it || it.h != null || it.m != null) { m.st = 'wander'; return; }
          if (stepFF(m, ffFor(m, 'i' + it.id, it.x, it.y), sp, dt) || Math.hypot(it.x - m.x, it.y - m.y) < 0.5) { it.m = m.id; m.carry = it.id; m.st = 'home'; }
        } else if (m.st === 'home') {
          if (stepFF(m, ffFor(m, 'n', m.nest.x, m.nest.y), sp, dt) || Math.hypot(m.nest.x - m.x, m.nest.y - m.y) < 0.6) { const it = items.find(i => i.id === m.carry); m.carry = null; if (it) { it.m = null; it.nest = m.id; bc({ t: 'dr', id: it.id, x: m.nest.x + (Math.random() - 0.5) * 1.2, y: m.nest.y + (Math.random() - 0.5) * 1.2, a: 'i' }); const q = items.find(i => i.id === it.id); if (q) q.nest = m.id; } m.st = 'wander'; m.tm = 3; }
        }
      } else if (m.t === 'crawl') {
        const p = m.tgt && players.find(q => q.pid === m.tgt && !q.dead && q.a === 'i');
        if (m.st === 'chase' && p) {
          const sees = los('i', m.x, m.y, p.x, p.y) && Math.hypot(p.x - m.x, p.y - m.y) < 12; m.tm = sees ? 3 : m.tm - dt; m.spd = Math.min(5.0, (m.spd || 2) + dt * 2.4);
          if (m.tm <= 0) { m.st = 'wander'; m.tgt = null; return; }
          stepFF(m, ffFor(m, 'p' + p.pid + Math.floor(p.x) + ',' + Math.floor(p.y), p.x, p.y), m.spd, dt);
          if (Math.hypot(p.x - m.x, p.y - m.y) < 0.8 && m.cd <= 0) { m.cd = 1.3; m.spd = 1; hurtP(p, 35, 'MAULED BY A CRAWLER'); }
          return;
        }
        const s = nearestP(m, 9, true); if (s) { m.st = 'chase'; m.tgt = s.pid; m.tm = 3; m.spd = 1.5; bc({ t: 'snd', a: 'i', x: m.x, y: m.y, r: 14, f: 110, d: 0.35, w: 'sawtooth' }); return; }
        const D = ffFor(m, 'w' + Math.floor(m.gx) + ',' + Math.floor(m.gy), m.gx, m.gy); if (stepFF(m, D, 1.8, dt) || Math.random() < dt * 0.08) { const sp0 = MAPS.i.spots[(Math.random() * MAPS.i.spots.length) | 0]; m.gx = sp0.x + 0.5; m.gy = sp0.y + 0.5; }
      } else if (m.t === 'lurk') {
        let p = players.find(q => q.pid === m.tgt && !q.dead && q.a === 'i'); if (!p) { const c = players.filter(q => !q.dead && q.a === 'i'); p = c[(Math.random() * c.length) | 0]; m.tgt = p ? p.pid : null; if (!p) { m.st = 'wander'; return; } }
        const d = Math.hypot(p.x - m.x, p.y - m.y), seen = seenBy(m, 9, 0.62);
        if (m.st === 'attack') { stepFF(m, ffFor(m, 'p' + Math.floor(p.x) + ',' + Math.floor(p.y), p.x, p.y), 6.5, dt); if (d < 0.8) { hurtP(p, 100, 'TAKEN BY THE LURKER'); m.st = 'flee'; m.tm = 25; m.anger = 0; m.tgt = null; } return; }
        if (seen) { m.anger += dt; m.near = 0; if (m.anger > 2.6) { m.st = 'attack'; bc({ t: 'snd', a: 'i', x: m.x, y: m.y, r: 14, f: 70, d: 0.6, w: 'sawtooth' }); return; } if (m.st !== 'flee') { m.st = 'flee'; m.tm = 3.5; m.fx = null; } }
        else m.anger = Math.max(0, m.anger - dt * 0.15);
        if (m.st === 'flee') {
          m.tm -= dt;
          if (!m.fx) { const D0 = bfsFrom('i', p.x, p.y); let bk = -1, bv = -1; for (let k = 0; k < D0.length; k++) if (D0[k] > bv && D0[k] < 14 && hsh(k, 3, idc) < 0.3) { bv = D0[k]; bk = k; } if (bk >= 0) m.fx = [(bk % MAPS.i.W) + 0.5, ((bk / MAPS.i.W) | 0) + 0.5]; else m.fx = [m.x, m.y]; }
          stepFF(m, ffFor(m, 'f' + m.fx[0] + ',' + m.fx[1], m.fx[0], m.fx[1]), sp * 1.3, dt);
          if (m.tm <= 0) { m.st = 'stalk'; m.fx = null; } return;
        }
        m.st = 'stalk';
        const bx = p.x - Math.cos(p.f) * 0.8, by = p.y - Math.sin(p.f) * 0.8, tx = walk('i', Math.floor(bx), Math.floor(by)) ? bx : p.x, ty = walk('i', Math.floor(bx), Math.floor(by)) ? by : p.y;
        stepFF(m, ffFor(m, 's' + Math.floor(tx) + ',' + Math.floor(ty), tx, ty), d > 6 ? sp : sp * 0.75, dt);
        if (d < 1.5) { m.near += dt; if (m.near > 1.6) { hurtP(p, 100, 'TAKEN BY THE LURKER'); m.st = 'flee'; m.tm = 30; m.near = 0; m.tgt = null; } } else m.near = Math.max(0, m.near - dt);
      } else if (m.t === 'manq') {
        const watched = seenBy(m, 15, 1.0);
        if (watched) { m.moving = 0; return; }
        const p = nearestP(m, 40); if (!p) return;
        stepFF(m, ffFor(m, 'p' + Math.floor(p.x) + ',' + Math.floor(p.y), p.x, p.y), sp, dt); m.moving = 1;
        if (Math.random() < dt * 3) bc({ t: 'snd', a: 'i', x: m.x, y: m.y, r: 8, f: 300 + Math.random() * 200, d: 0.05, w: 'triangle' });
        if (Math.hypot(p.x - m.x, p.y - m.y) < 0.6 && m.cd <= 0) { m.cd = 2; hurtP(p, 90, 'NECK SNAPPED BY A MANNEQUIN'); }
      } else if (m.t === 'leech') {
        if (m.st === 'ceil') { for (const p of players) if (!p.dead && p.a === 'i' && !p.leech && Math.hypot(p.x - m.x, p.y - m.y) < 0.65) { m.st = 'on'; m.on = p.pid; m.grip = 7; m.tm = 8; p.leech = m.id; bc({ t: 'snd', a: 'i', x: m.x, y: m.y, r: 10, f: 240, d: 0.3, w: 'sawtooth' }); break; } return; }
        if (m.st === 'on') { const p = players.find(q => q.pid === m.on); if (!p || p.dead) { m.st = 'crawl'; m.on = null; m.tm = 6; return; } m.x = p.x; m.y = p.y; m.tm -= dt; if (m.cd <= 0) { m.cd = 1; hurtP(p, 9, 'SUFFOCATED BY A CEILING LEECH'); } if (m.tm <= 0) unleech(m, p); return; }
        if (m.st === 'crawl') { m.tm -= dt; const D = ffFor(m, 'c', m.nest.x, m.nest.y); stepFF(m, D, sp, dt); if (m.tm <= 0) { m.st = 'ceil'; const s = MAPS.i.leech.slice().sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0]; if (s) { m.x = s.x; m.y = s.y; } } }
      } else if (m.t === 'hound') {
        for (const p of players) { if (p.dead || p.a !== 'o') continue; const d = Math.hypot(p.x - m.x, p.y - m.y); const r = p.noise === 2 ? 9 : p.noise === 1 ? 2.4 : 1.1; if (d < r) { m.st = 'hunt'; m.gx = p.x; m.gy = p.y; m.tm = 4; } if (d < 0.9 && m.cd <= 0 && m.st === 'hunt') { m.cd = 1.6; hurtP(p, 55, 'EATEN BY A HOUND'); bc({ t: 'snd', a: 'o', x: m.x, y: m.y, r: 14, f: 90, d: 0.4, w: 'sawtooth' }); } }
        if (m.st === 'hunt') { m.tm -= dt; const D = ffFor(m, 'h' + Math.floor(m.gx) + ',' + Math.floor(m.gy), m.gx, m.gy); if (stepFF(m, D, sp, dt) || m.tm <= 0) { m.st = 'wander'; m.tm = 3; } return; }
        m.tm -= dt; const D = ffFor(m, 'w' + Math.floor(m.gx) + ',' + Math.floor(m.gy), m.gx, m.gy); if (stepFF(m, D, 1.6, dt) || m.tm <= 0) { m.tm = 5 + Math.random() * 5; for (let k = 0; k < 10; k++) { const x = 3 + Math.random() * (MAPS.o.W - 6), y = 3 + Math.random() * (MAPS.o.H - 6); if (walk('o', Math.floor(x), Math.floor(y))) { m.gx = x; m.gy = y; break; } } }
        if (Math.random() < dt * 0.3) bc({ t: 'snd', a: 'o', x: m.x, y: m.y, r: 16, f: 140 + Math.random() * 40, d: 0.25, w: 'sawtooth' });
      }
    }
    function hostTick(dt) {
      DAY.clock += dt;
      if (DAY.leaving >= 0 && DAY.clock >= DAY.leaving) { hostTakeoff(''); return; }
      if (hour() >= 24) { hostTakeoff('MIDNIGHT'); return; }
      if (players.every(p => p.dead)) { hostTakeoff('CREW LOST'); return; }
      hostSpawns();
      for (const m of mons) monTick(m, dt);
      mons = mons.filter(m => !m.dead || (m.deadT = (m.deadT || 0) + dt) < 0.1);
      /* mines */
      for (const mi of mines) {
        if (mi.boom >= 0) continue;
        const on = players.find(p => !p.dead && p.a === 'i' && Math.hypot(p.x - mi.x, p.y - mi.y) < 0.42);
        if (on && !mi.on) { mi.on = on.pid; bc({ t: 'snd', a: 'i', x: mi.x, y: mi.y, r: 6, f: 1500, d: 0.12 }); }
        else if (!on && mi.on) { const P0 = players.find(p => p.pid === mi.on); if (!P0 || Math.hypot(P0.x - mi.x, P0.y - mi.y) > 0.45) { mi.boom = 0; bc({ t: 'boom', id: mi.id, x: mi.x, y: mi.y, a: 'i' }); for (const p of players) if (p.a === 'i' && !p.dead) { const d = Math.hypot(p.x - mi.x, p.y - mi.y); if (d < 1.4) hurtP(p, 85, 'STEPPED ON A MINE'); else if (d < 2.8) hurtP(p, 35, 'CAUGHT IN AN EXPLOSION'); } for (const m of mons) if (m.a === 'i' && Math.hypot(m.x - mi.x, m.y - mi.y) < 2.5) hurtMon(m, 5, null, 0); } }
      }
      /* turrets */
      for (const t of turrets) {
        if (t.off > 0) { t.off -= dt; t.tr = null; continue; }
        let tgt = null; for (const p of players) { if (p.dead || p.a !== 'i') continue; const d = Math.hypot(p.x - t.x, p.y - t.y); if (d < 10 && Math.abs(angD(Math.atan2(p.y - t.y, p.x - t.x), t.aim)) < (t.tr ? 1.2 : 0.55) && los('i', t.x, t.y, p.x, p.y)) { tgt = p; break; } }
        if (tgt) { if (t.tr !== tgt.pid) { t.tr = tgt.pid; t.wind = 0.7; bc({ t: 'snd', a: 'i', x: t.x, y: t.y, r: 12, f: 1200, d: 0.3 }); } t.aim += angD(Math.atan2(tgt.y - t.y, tgt.x - t.x), t.aim) * Math.min(1, dt * 6); t.wind -= dt; t.cd -= dt; if (t.wind <= 0 && t.cd <= 0) { t.cd = 0.13; hurtP(tgt, 7, 'SHOT BY A TURRET'); bc({ t: 'snd', a: 'i', x: t.x, y: t.y, r: 14, f: 160, d: 0.04, w: 'square' }); } }
        else { t.tr = null; t.aim = t.base + Math.sin(G.t * 0.7 + t.id) * 1.0; }
      }
    }
    /* ---------- my employee (every phone moves its own) ---------- */
    function useTarget() {
      if (!DAY || DAY.over || me.dead) return null; const p = me;
      if (p.a === 'o') {
        const S = MAPS.o.ship;
        if (Math.hypot(p.x - S.term.x, p.y - S.term.y) < 1.3) return { k: 'term', l: 'TERMINAL' };
        if (Math.hypot(p.x - S.lever.x, p.y - S.lever.y) < 1.3) return { k: 'lever', l: DAY.leaving >= 0 ? 'LEAVING...' : 'TAKE OFF' };
        if (Math.hypot(p.x - S.charge.x, p.y - S.charge.y) < 1.3) { const it = heldIt(p); if (it && it.k === 'tool' && (it.s === 'flash' || it.s === 'pro')) return { k: 'charge', l: 'CHARGE' }; }
        if (Math.hypot(p.x - MAPS.o.mainDoor.x, p.y - MAPS.o.mainDoor.y) < 1.4) return { k: 'enter', to: MAPS.i.entr, l: 'ENTER' };
        if (Math.hypot(p.x - MAPS.o.hatch.x, p.y - MAPS.o.hatch.y) < 1.2) return { k: 'enter', to: MAPS.i.fire, l: 'FIRE EXIT' };
      } else {
        if (Math.hypot(p.x - MAPS.i.entr.x, p.y - MAPS.i.entr.y) < 1.2) return { k: 'exit', to: { x: MAPS.o.mainDoor.x - 1, y: MAPS.o.mainDoor.y }, l: 'EXIT' };
        if (Math.hypot(p.x - MAPS.i.fire.x, p.y - MAPS.i.fire.y) < 1.2) return { k: 'exit', to: { x: MAPS.o.hatch.x, y: MAPS.o.hatch.y + 1 }, l: 'EXIT' };
      }
      let best = null, bd = 1.05;
      for (const it of items) { if (it.h != null || it.m != null || it.a !== p.a) continue; const d = Math.hypot(it.x - p.x, it.y - p.y); if (d < bd) { bd = d; best = it; } }
      if (best) return { k: 'take', it: best, l: twoH(p) ? 'HANDS FULL' : p.inv.indexOf(null) < 0 ? 'FULL' : 'GRAB' };
      if (p.a === 'i') for (const d of doors) { const cx = d.x + (d.v ? 0.5 : 1), cy = d.y + (d.v ? 1 : 0.5); if (Math.hypot(p.x - cx, p.y - cy) < 1.5) return { k: 'door', d, l: d.open ? 'CLOSE' : 'OPEN' }; }
      return null;
    }
    function doUse() {
      const u = useTarget(); if (!u) return;
      if (u.k === 'term') { G.termOpen = true; G.term = 'main'; sfx(900, 0.05, 0.04, 'square'); }
      else if (u.k === 'lever') { if (DAY.leaving < 0) { if (G.leverArm > 0) { send({ k: 'lever' }); G.leverArm = 0; } else { G.leverArm = 2.5; toast('PULL AGAIN TO TAKE OFF'); } } }
      else if (u.k === 'charge') { const it = heldIt(me); it.bat = TOOL[it.s].bat; toast('BATTERY CHARGED'); sfx(1200, 0.3, 0.04, 'square'); }
      else if (u.k === 'enter' || u.k === 'exit') { me.a = u.k === 'enter' ? 'i' : 'o'; me.x = u.to.x; me.y = u.to.y + (u.k === 'enter' ? -0.6 : 0); G.camX = me.x; G.camY = me.y; G.fade = 1; sfx(150, 0.3, 0.05, 'square'); send({ k: 'noise', r: 8 }); }
      else if (u.k === 'take') { if (twoH(me) || me.inv.indexOf(null) < 0) { toast(twoH(me) ? 'BOTH HANDS ARE FULL' : 'POCKETS FULL'); return; } if (G.pend > 0) return; G.pend = 0.6; send({ k: 'take', id: u.it.id, x: me.x, y: me.y, a: me.a }); }
      else if (u.k === 'door') send({ k: 'door', id: u.d.id });
    }
    function dropHeld() { const it = heldIt(me); if (!it) return; const x = me.x + Math.cos(me.f) * 0.35, y = me.y + Math.sin(me.f) * 0.35; send({ k: 'drop', id: it.id, x, y, bat: it.bat }); if (!net || net.host) return; it.h = null; me.inv[me.sel] = null; }
    function useHeld() {
      const it = heldIt(me); if (!it || me.dead) return;
      if (it.k === 'tool' && (it.s === 'flash' || it.s === 'pro')) { me.light = !me.light; sfx(me.light ? 1300 : 900, 0.03, 0.04, 'square'); return; }
      if (it.k === 'tool' && it.s === 'shovel') { if (G.swingT > 0) return; G.swingT = 0.55; G.fx.push({ k: 'swing', x: me.x, y: me.y, f: me.f, a: me.a, t: 0 }); sfx(240, 0.06, 0.04, 'triangle'); send({ k: 'swing', x: me.x, y: me.y, f: me.f }); return; }
      if (it.k === 'tool' && it.s === 'stun') { send({ k: 'stun', id: it.id, x: me.x + Math.cos(me.f) * 3, y: me.y + Math.sin(me.f) * 3 }); G.fx.push({ k: 'throw', x0: me.x, y0: me.y, x: me.x + Math.cos(me.f) * 3, y: me.y + Math.sin(me.f) * 3, a: me.a, t: 0 }); if (net && !net.host) { me.inv[me.sel] = null; } return; }
      if (it.k === 'scrap' && SCRAP[it.s][5] === 'horn') { send({ k: 'horn' }); return; }
      if (it.k === 'scrap') toast(SCRAP[it.s][0] + '  ·  $' + it.v + '  ·  ' + SCRAP[it.s][3] + ' LB');
    }
    function scan() { if (G.scanT > 0 || !DAY) return; G.scanT = 1.6; G.scans = items.filter(i => i.h == null && i.m == null && i.a === me.a && i.k === 'scrap' && Math.hypot(i.x - me.x, i.y - me.y) < 9 && los(me.a, me.x, me.y, i.x, i.y)).map(i => ({ id: i.id, t: 0 })); G.ping = 0; sfx(600, 0.2, 0.04, 'sine'); }
    function weight(p) { let w = 0; for (const id of p.inv) { const it = id && items.find(i => i.id === id); if (it) w += it.k === 'scrap' ? SCRAP[it.s][3] : TOOL[it.s].w; } return w; }
    function readInput() {
      let x = 0, y = 0, run = false; const K = G.keys;
      if (K.has('KeyA') || K.has('ArrowLeft')) x -= 1; if (K.has('KeyD') || K.has('ArrowRight')) x += 1; if (K.has('KeyW') || K.has('ArrowUp')) y -= 1; if (K.has('KeyS') || K.has('ArrowDown')) y += 1;
      run = K.has('ShiftLeft') || K.has('ShiftRight');
      if (G.stick) { const s = G.stick, R0 = G.stickR; let dx = (s.x - s.x0) / R0, dy = (s.y - s.y0) / R0; const l = Math.hypot(dx, dy); run = l > 0.92; if (l > 1) { dx /= l; dy /= l; } if (l < 0.15) { dx = 0; dy = 0; } x = dx; y = dy; }
      const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
      return { x, y, run };
    }
    function localTick(dt) {
      const p = me; if (p.dead || !DAY || DAY.over) return;
      const I = G.termOpen ? { x: 0, y: 0, run: false } : readInput(), mag = Math.hypot(I.x, I.y);
      const wf = 1 - Math.min(0.5, weight(p) / 170), canRun = I.run && p.sta > 0.05 && mag > 0.5 && !p.leech;
      const spd = (canRun ? 5.4 : 3.3) * wf * (p.leech ? 0.7 : 1);
      if (canRun) p.sta = Math.max(0, p.sta - dt * 0.26); else p.sta = Math.min(1, p.sta + dt * (mag > 0.1 ? 0.12 : 0.22));
      p.noise = mag < 0.1 ? 0 : canRun ? 2 : 1;
      moveC(p, I.x * spd * dt, I.y * spd * dt, 0.27, p.a);
      if (G.aim && G.aim.on) p.f = G.aim.f; else if (G.mouse && G.kb) p.f = Math.atan2(G.mouse.y - p.y, G.mouse.x - p.x); else if (mag > 0.2) { const t = Math.atan2(I.y, I.x); p.f += angD(t, p.f) * Math.min(1, dt * 12); }
      p.walk = (p.walk || 0) + mag * spd * dt;
      if (mag > 0.1 && Math.floor(p.walk * 1.4) !== Math.floor((p.walk - mag * spd * dt) * 1.4)) sfx(canRun ? 70 : 55, 0.03, canRun ? 0.025 : 0.012, 'triangle');
      const L = heldIt(p); if (L && L.k === 'tool' && (L.s === 'flash' || L.s === 'pro') && p.light && L.bat > 0) L.bat = Math.max(0, L.bat - dt);
      if (p.leech) { const ang = Math.atan2(I.y, I.x); if (mag > 0.6) { const dir = Math.sign(I.x || 0.001); if (dir !== G.wigD) { G.wigD = dir; send({ k: 'shake' }); } } }
      G.swingT = Math.max(0, (G.swingT || 0) - dt); G.leverArm = Math.max(0, (G.leverArm || 0) - dt); G.pend = Math.max(0, (G.pend || 0) - dt); G.fade = Math.max(0, (G.fade || 0) - dt * 2.5);
    }
    /* ---------- network ---------- */
    const pk = p => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100, p.a === 'i' ? 1 : 0, Math.round(p.f * 100) / 100, p.light ? 1 : 0, p.noise, p.sel, p.inv.map(i => i || ''), Math.round(p.sta * 100) / 100];
    function unpk(p, s) {
      if (!Array.isArray(s) || s.length < 8) return; const ok = v => typeof v === 'number' && isFinite(v);
      if (!ok(s[0]) || !ok(s[1])) return;
      if (p.tx == null || p.a !== (s[2] ? 'i' : 'o')) { p.x = s[0]; p.y = s[1]; }
      p.tx = s[0]; p.ty = s[1]; p.a = s[2] ? 'i' : 'o'; p.f = +s[3] || 0; p.light = !!s[4]; p.noise = s[5] | 0; p.sel = clamp(s[6] | 0, 0, 3);
      if (Array.isArray(s[7]) && isHost()) p.inv = s[7].slice(0, 4).map(id => id && items.some(i => i.id === id && i.h === p.pid) ? id : null);
      p.lastS = G.t;
    }
    function follow(p, dt) { if (p.tx == null) return; const dx = p.tx - p.x, dy = p.ty - p.y; if (dx * dx + dy * dy > 16) { p.x = p.tx; p.y = p.ty; } else { const f = Math.min(1, dt * 12); p.x += dx * f; p.y += dy * f; } }
    function netTick(dt) {
      if (!net) return; net.sendT -= dt; if (net.sendT > 0) return; net.sendT = 1 / 14;
      if (net.host) {
        if (!DAY) return;
        NET.bcast({ k: 'S', n: net.n, c: Math.round(DAY.clock * 10) / 10, P: players.map(p => [p.pid].concat(pk(p), [p.hp, p.dead, p.leech ? 1 : 0])), M: mons.filter(m => !m.dead).map(m => [m.id, m.t, m.a === 'i' ? 1 : 0, Math.round(m.x * 100) / 100, Math.round(m.y * 100) / 100, Math.round(m.f * 10) / 10, m.st, m.carry || '', m.moving ? 1 : 0, m.stun > 0 ? 1 : 0]), Tu: turrets.map(t => [Math.round(t.aim * 100) / 100, t.tr ? 1 : 0, t.off > 0 ? 1 : 0]), Mi: mines.map(m => m.on ? 1 : 0) }, true);
      } else if (DAY && !DAY.over) NET.send({ k: 'p', n: net.n, s: pk(me) }, true);
    }
    function clientSnap(d) {
      if (!DAY) return;
      if (typeof d.c === 'number') { if (Math.abs(d.c - DAY.clock) > 1) DAY.clock = d.c; }
      if (Array.isArray(d.P)) for (const e of d.P) { const p = players.find(q => q.pid === e[0]); if (!p) continue; if (p !== me) unpk(p, e.slice(1)); p.hp = e[10]; if (e[11] && !p.dead) { p.dead = 1; } p.leech = e[12] ? 1 : 0; }
      if (Array.isArray(d.M)) { const seen = new Set(); for (const e of d.M) { seen.add(e[0]); let m = mons.find(q => q.id === e[0]); if (!m) { m = { id: e[0], t: e[1], x: e[3], y: e[4], f: 0 }; mons.push(m); } m.t = e[1]; m.a = e[2] ? 'i' : 'o'; m.tx = e[3]; m.ty = e[4]; m.f = e[5]; m.st = e[6]; m.carry = e[7] || null; m.moving = e[8]; m.stunned = e[9]; m.lastS = G.t; } mons = mons.filter(m => seen.has(m.id)); }
      if (Array.isArray(d.Tu)) d.Tu.forEach((e, i) => { const t = turrets[i]; if (t) { t.aim = e[0]; t.tr = e[1] ? 1 : null; t.off = e[2] ? 1 : 0; } });
      if (Array.isArray(d.Mi)) d.Mi.forEach((v, i) => { if (mines[i]) mines[i].on = v ? 1 : null; });
      for (const it of items) { if (it.m) { const m = mons.find(q => q.id === it.m); if (!m || m.carry !== it.id) it.m = null; } }
      for (const m of mons) if (m.carry) { const it = items.find(i => i.id === m.carry); if (it) it.m = m.id; }
    }
    /* ---------- pixel buffer + caches ---------- */
    const mkc = (w, h) => { const o = document.createElement('canvas'); o.width = Math.max(1, w | 0); o.height = Math.max(1, h | 0); return [o, o.getContext('2d')]; };
    function lay() {
      const S = self, s = Math.max(2, Math.round(Math.min(S.W || 390, S.H || 700) / 190)), bw = Math.ceil((S.W || 390) / s), bh = Math.ceil((S.H || 700) / s);
      G.s = s; G.px = (S.ox || 0) / s; G.py = (S.oy || 0) / s; G.pw = (S.w || 390) / s; G.ph = (S.h || 600) / s;
      if (!G.buf || G.bw !== bw || G.bh !== bh) { G.bw = bw; G.bh = bh; if (G.buf) { G.buf.width = bw; G.buf.height = bh; } if (G.lm) { G.lm.width = bw; G.lm.height = bh; } G.scan0 = null; }
      const w = S.w, h = S.h, R0 = clamp(Math.min(w, h) * 0.12, 36, 62); G.stickR = R0;
      G.aimC = { x: w - R0 * 1.35, y: h - R0 * 1.35, r: R0 };
      const ax = G.aimC.x, ay = G.aimC.y;
      G.btn = { use: { x: ax - R0 * 1.75, y: ay - R0 * 0.15, r: R0 * 0.56 }, item: { x: ax - R0 * 1.22, y: ay - R0 * 1.38, r: R0 * 0.48 }, drop: { x: ax + R0 * 0.1, y: ay - R0 * 1.78, r: R0 * 0.4 }, scan: { x: ax - R0 * 2.42, y: ay - R0 * 1.3, r: R0 * 0.42 } };
      const sz = clamp(Math.min(w, h) * 0.105, 32, 46); G.slots = [0, 1, 2, 3].map(i => ({ x: 10, y: 66 + i * (sz + 6), w: sz, h: sz }));
    }
    function bufc() { if (!G.buf) { const [o, c] = mkc(G.bw, G.bh); G.buf = o; G.bc = c; } return G.bc; }
    function freeCaches() { for (const k of ['buf', 'lm', 'mi', 'mo']) if (G[k]) { G[k].width = 1; G[k].height = 1; G[k] = null; } G.mapK = null; }
    function paintMaps() {
      const key = DAY ? DAY.seed : 0; if (G.mapK === key && G.mi && G.mo) return; G.mapK = key;
      G.mi = paintIn(MAPS.i, DAY.mo); G.mo = paintOut(MAPS.o, DAY.mo);
    }
    function paintIn(M, mo) {
      const [o, c] = mkc(M.W * T, M.H * T), fac = M.style === 'factory', R = mulberry(DAY.seed ^ 77);
      const wallTop = fac ? '#16171b' : '#1a1016', front = fac ? '#4c5058' : '#5e3442', front2 = fac ? '#3a3d44' : '#4a2834';
      for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) {
        const v = M.g[y * M.W + x], X = x * T, Y = y * T;
        if (v === 0) {
          c.fillStyle = wallTop; c.fillRect(X, Y, T, T);
          if (y + 1 < M.H && M.g[(y + 1) * M.W + x]) { c.fillStyle = front; c.fillRect(X, Y + 5, T, 7); c.fillStyle = front2; c.fillRect(X, Y + 10, T, 2); if (fac) { c.fillStyle = '#6a6e76'; c.fillRect(X + 2, Y + 7, 1, 1); c.fillRect(X + 9, Y + 7, 1, 1); if ((x + y) % 5 === 0) { c.fillStyle = '#2a2c30'; c.fillRect(X, Y + 6, T, 2); } } else { c.fillStyle = '#7a4a58'; for (let k = 1; k < T; k += 3) c.fillRect(X + k, Y + 5, 1, 4); c.fillStyle = '#3a1e28'; c.fillRect(X, Y + 9, T, 1); } c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(X, Y + 5, T, 1); }
          continue;
        }
        if (fac) { const n = hsh(x, y, 3); c.fillStyle = n < 0.5 ? '#34373c' : '#383b40'; c.fillRect(X, Y, T, T); c.fillStyle = '#2a2c30'; c.fillRect(X, Y, T, 1); c.fillRect(X, Y, 1, T); if (n > 0.82) { c.fillStyle = '#2e3034'; for (let k = 2; k < T; k += 3) c.fillRect(X + 1, Y + k, T - 2, 1); } if (n < 0.06) { c.fillStyle = 'rgba(80,60,30,.35)'; c.fillRect(X + 2, Y + 3, 6, 5); } }
        else { c.fillStyle = (x % 2) ? '#4a3020' : '#52361f'; c.fillRect(X, Y, T, T); c.fillStyle = '#3a2416'; c.fillRect(X, Y + ((x * 7) % T), T, 1); c.fillRect(X + T - 1, Y, 1, T); if (hsh(x, y, 4) < 0.1) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(X + 3, Y + 2, 5, 3); } }
        /* shadow under the wall front */
        if (y > 0 && M.g[(y - 1) * M.W + x] === 0) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(X, Y, T, 3); }
      }
      for (const d of M.deco) {
        const X = d.x * T, Y = d.y * T;
        if (d.k === 'rug') { c.fillStyle = d.c; c.fillRect(X + 2, Y + 2, d.w * T - 4, d.h * T - 4); c.strokeStyle = '#c8a050'; c.lineWidth = 1; c.strokeRect(X + 4.5, Y + 4.5, d.w * T - 9, d.h * T - 9); }
        else if (d.k === 'puddle') { c.fillStyle = fac ? 'rgba(40,60,70,.55)' : 'rgba(30,20,20,.4)'; c.beginPath(); c.ellipse(X + 6, Y + 6, 5 + d.s * 2, 3 + d.s, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(150,200,220,.15)'; c.fillRect(X + 4, Y + 5, 3, 1); }
      }
      for (const d of M.deco) {
        const X = d.x * T, Y = d.y * T;
        if (d.k === 'crate') { c.fillStyle = '#5a442c'; c.fillRect(X + 1, Y + 1, 10, 10); c.fillStyle = '#7a5e3c'; c.fillRect(X + 1, Y + 1, 10, 2); c.strokeStyle = '#3a2a1a'; c.strokeRect(X + 1.5, Y + 1.5, 9, 9); c.beginPath(); c.moveTo(X + 2, Y + 2); c.lineTo(X + 10, Y + 10); c.stroke(); }
        else if (d.k === 'barrel') { c.fillStyle = d.s < 0.5 ? '#7a2e24' : '#2e5a34'; c.beginPath(); c.arc(X + 6, Y + 6, 5, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(X + 5, Y + 5, 2.5, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(X + 6, Y + 6, 3.5, 0, TAU); c.stroke(); }
        else if (d.k === 'machine') { c.fillStyle = '#4a5058'; c.fillRect(X, Y, T, T); c.fillStyle = '#5e646e'; c.fillRect(X, Y, T, 3); c.fillStyle = '#2a2e34'; c.fillRect(X + 2, Y + 5, 8, 4); c.fillStyle = R() < 0.5 ? '#3aff6a' : '#ffb03a'; c.fillRect(X + 3, Y + 6, 1, 1); c.fillRect(X + 6, Y + 6, 1, 1); }
        else if (d.k === 'table') { c.fillStyle = '#3a2216'; c.fillRect(X + 1, Y + 2, 10, 8); c.fillStyle = '#5a3a24'; c.fillRect(X + 1, Y + 2, 10, 2); c.fillStyle = '#e8e0d0'; c.fillRect(X + 4, Y + 5, 2, 2); }
        else if (d.k === 'shelf') { c.fillStyle = '#3a2216'; c.fillRect(X, Y + 1, T, 10); c.fillStyle = '#2a160e'; c.fillRect(X, Y + 4, T, 1); c.fillRect(X, Y + 8, T, 1); for (let k = 0; k < 5; k++) { c.fillStyle = ['#8a3a2a', '#2a4a7a', '#7a6a2a', '#3a6a3a'][(k + d.x) % 4]; c.fillRect(X + 1 + k * 2, Y + 2, 1, 2); c.fillRect(X + 2 + k * 2, Y + 5, 1, 3); } }
        else if (d.k === 'plant') { c.fillStyle = '#6a3a24'; c.fillRect(X + 3, Y + 6, 6, 5); c.fillStyle = '#2e6a34'; c.beginPath(); c.arc(X + 6, Y + 5, 4, 0, TAU); c.fill(); c.fillStyle = '#4a8a3e'; c.beginPath(); c.arc(X + 5, Y + 4, 2, 0, TAU); c.fill(); }
        else if (d.k === 'chest') { c.fillStyle = '#4a2a14'; c.fillRect(X + 1, Y + 2, 10, 8); c.fillStyle = '#c8a040'; c.fillRect(X + 1, Y + 5, 10, 1); c.fillRect(X + 5, Y + 4, 2, 3); }
      }
      /* the entrance and fire exit */
      const door = p => { const X = Math.floor(p.x) * T, Y = Math.floor(p.y) * T; c.fillStyle = '#1e2a22'; c.fillRect(X - 6, Y + 1, 24, 10); c.strokeStyle = '#3a5a44'; c.strokeRect(X - 5.5, Y + 1.5, 23, 9); c.fillStyle = '#4a7a5a'; c.fillRect(X + 2, Y + 5, 8, 2); c.fillRect(X + 4, Y + 3, 4, 1); };
      door(M.entr); door(M.fire);
      for (const v of M.vents) { const X = Math.floor(v.x) * T, Y = Math.floor(v.y) * T; c.fillStyle = '#1a1c20'; c.fillRect(X + 1, Y + 2, 10, 8); c.fillStyle = '#4a4e56'; for (let k = 0; k < 4; k++) c.fillRect(X + 2, Y + 3 + k * 2, 8, 1); }
      return o;
    }
    function paintOut(M, mo) {
      const [o, c] = mkc(M.W * T, M.H * T), gr = mo.gr;
      for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) {
        const v = M.g[y * M.W + x], X = x * T, Y = y * T, n = hsh(x, y, 9);
        c.fillStyle = gr[0]; c.fillRect(X, Y, T, T); c.globalAlpha = 0.85 * vn2(x / 6, y / 6, 11); c.fillStyle = gr[1]; c.fillRect(X, Y, T, T); c.globalAlpha = 0.7 * vn2(x / 9 + 40, y / 9, 13); c.fillStyle = gr[2]; c.fillRect(X, Y, T, T); c.globalAlpha = 1;
        for (let k = 0; k < 3; k++) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(X + ((hsh(x, y, k) * 11) | 0), Y + ((hsh(y, x, k) * 11) | 0), 1, 1); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(X + ((hsh(x, y, k + 5) * 11) | 0), Y + ((hsh(y, x, k + 5) * 11) | 0), 1, 1); }
        if (v === 0) { c.fillStyle = mo.rock; c.fillRect(X, Y, T, T); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(X, Y, T, 2); if (y + 1 < M.H && M.g[(y + 1) * M.W + x] !== 0) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(X, Y + T - 3, T, 3); } }
        if (v === 4) { c.fillStyle = (x + y) % 2 ? '#454a52' : '#4a4f58'; c.fillRect(X, Y, T, T); c.fillStyle = '#383c44'; c.fillRect(X, Y, T, 1); c.fillRect(X, Y, 1, T); }
        if (v === 3) { c.fillStyle = '#2a2d34'; c.fillRect(X, Y, T, T); c.fillStyle = '#e8742a'; if ((x + y) % 2) c.fillRect(X, Y + 4, T, 3); c.fillStyle = '#3e424a'; c.fillRect(X, Y, T, 2); }
      }
      /* path from the ship to the facility */
      c.fillStyle = 'rgba(0,0,0,.14)'; for (let x = M.ship.x1 + 1; x < M.fac.x0; x++) { const y = 19 + Math.round(Math.sin(x * 0.4) * 0.6); c.fillRect(x * T, y * T + 2, T, T * 2 - 4); }
      for (const d of M.deco) {
        const X = d.x * T, Y = d.y * T;
        if (d.k === 'tuft') { c.fillStyle = mo.id === 'ash' ? '#4a3a3a' : mo.id === 'rust' ? '#8a6a3a' : '#5a8a4a'; c.fillRect(X, Y, 1, 3); c.fillRect(X + 2, Y - 1, 1, 4); c.fillRect(X + 4, Y + 1, 1, 2); }
        else if (d.k === 'pool') { c.fillStyle = mo.id === 'ash' ? 'rgba(255,90,30,.45)' : 'rgba(30,40,40,.45)'; c.beginPath(); c.ellipse(X + 6, Y + 6, 5 + d.s * 3, 3 + d.s * 2, 0, 0, TAU); c.fill(); }
      }
      for (const d of M.deco) {
        const X = d.x * T, Y = d.y * T;
        if (d.k === 'rock') { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(X + 7, Y + 9, 6, 3, 0, 0, TAU); c.fill(); c.fillStyle = mo.rock; c.beginPath(); c.moveTo(X + 1, Y + 9); c.lineTo(X + 3, Y + 2); c.lineTo(X + 8, Y + 1); c.lineTo(X + 11, Y + 6); c.lineTo(X + 10, Y + 10); c.fill(); c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(X + 4, Y + 3, 3, 2); }
        else if (d.k === 'dead') { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(X + 6, Y + 10, 6, 2, 0, 0, TAU); c.fill(); c.strokeStyle = '#3a2418'; c.lineWidth = 2; c.beginPath(); c.moveTo(X + 6, Y + 10); c.lineTo(X + 6, Y - 4); c.moveTo(X + 6, Y + 2); c.lineTo(X + 1, Y - 3); c.moveTo(X + 6, Y - 1); c.lineTo(X + 11, Y - 6); c.stroke(); c.lineWidth = 1; }
        else if (d.k === 'pine') { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(X + 7, Y + 10, 7, 3, 0, 0, TAU); c.fill(); for (let k = 0; k < 3; k++) { c.fillStyle = ['#1e3a24', '#244a2c', '#2e5a34'][k]; c.beginPath(); c.moveTo(X + 6, Y - 8 + k * 4); c.lineTo(X - 1 + k, Y + 6 - k * 2 + k * 4 - 4); c.lineTo(X + 13 - k, Y + 6 - k * 2 + k * 4 - 4); c.fill(); } }
        else if (d.k === 'spire') { c.fillStyle = '#120e10'; c.beginPath(); c.moveTo(X + 3, Y + 10); c.lineTo(X + 6, Y - 6); c.lineTo(X + 9, Y + 10); c.fill(); c.fillStyle = '#ff5a2a'; c.fillRect(X + 6, Y + 2, 1, 3); }
      }
      /* the facility building */
      const F0 = M.fac, X0 = F0.x0 * T, Y0 = F0.y0 * T, W0 = (F0.x1 - F0.x0 + 1) * T, H0 = (F0.y1 - F0.y0 + 1) * T;
      c.fillStyle = '#2a2c30'; c.fillRect(X0, Y0, W0, H0); c.fillStyle = '#34373c'; for (let y = Y0 + 4; y < Y0 + H0; y += 8) c.fillRect(X0 + 2, y, W0 - 4, 1);
      c.fillStyle = '#22242a'; c.fillRect(X0 + 10, Y0 + 12, 30, 20); c.fillStyle = '#5a6068'; c.fillRect(X0 + 12, Y0 + 14, 26, 2);
      c.fillStyle = '#3a3e46'; c.fillRect(X0 + W0 - 40, Y0 + H0 - 50, 24, 24); c.fillStyle = '#1a1c20'; c.beginPath(); c.arc(X0 + W0 - 28, Y0 + H0 - 38, 9, 0, TAU); c.fill();
      c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(X0 - 4, Y0, 4, H0);
      c.fillStyle = '#1a1c20'; c.fillRect(X0 - 2, 18 * T, 6, 2 * T); c.fillStyle = '#e8742a'; c.fillRect(X0 - 2, 18 * T - 2, 6, 2); c.fillRect(X0 - 2, 20 * T, 6, 2);
      const hX = Math.floor(M.hatch.x) * T, hY = Math.floor(M.hatch.y) * T; c.fillStyle = '#3a3e46'; c.fillRect(hX - 2, hY - 2, 16, 16); c.fillStyle = '#5a6068'; c.fillRect(hX, hY, 12, 12); c.fillStyle = '#2a2c30'; c.fillRect(hX + 5, hY + 2, 2, 8); c.fillRect(hX + 2, hY + 5, 8, 2);
      return o;
    }
    /* ---------- sprites ---------- */
    const B2 = (x, y) => [Math.round((x - G.camX) * T + G.px + G.pw / 2), Math.round((y - G.camY) * T + G.py + G.ph / 2)];
    function dScrap(b, s, X, Y) {
      const S0 = SCRAP[s], col = S0[6], sh = S0[5]; b.fillStyle = col;
      const R = (x, y, w, h, c) => { if (c) b.fillStyle = c; b.fillRect(X + x, Y + y, w, h); };
      if (sh === 'bell') { R(-2, -3, 4, 4); R(-3, 0, 6, 2); R(-1, 2, 2, 1, '#8a6a20'); }
      else if (sh === 'duck') { R(-3, -1, 5, 3); R(0, -3, 3, 3); R(3, -2, 1, 1, '#ff8a2a'); }
      else if (sh === 'reg') { R(-4, -3, 8, 6); R(-3, -5, 6, 2, '#9aa8b8'); R(-3, -2, 6, 1, '#3aff8a'); }
      else if (sh === 'cup') { R(-2, -3, 4, 3); R(-1, 0, 2, 2); R(-2, 2, 4, 1); }
      else if (sh === 'eng') { R(-4, -3, 8, 6); R(-5, -2, 1, 4, '#4a4e56'); R(4, -2, 1, 4, '#4a4e56'); R(-2, -4, 4, 1, '#9aa0aa'); }
      else if (sh === 'bot') { R(-2, -3, 4, 4); R(-1, 1, 2, 2); R(-1, -2, 1, 1, '#ff3a3a'); R(1, -2, 1, 1, '#ff3a3a'); }
      else if (sh === 'lamp') { R(-1, -1, 2, 5, '#8a6a3a'); R(-3, -4, 6, 3, col); }
      else if (sh === 'phone' || sh === 'gphone') { R(-2, -3, 4, 6); R(-1, -2, 2, 3, sh === 'gphone' ? '#ffd23a' : '#6a8aa8'); }
      else if (sh === 'mug') { R(-2, -2, 3, 4); R(1, -1, 1, 2); }
      else if (sh === 'horn') { R(-3, -1, 3, 2, '#2a2a2a'); R(0, -2, 3, 4); }
      else if (sh === 'jar') { R(-2, -3, 4, 5); R(-2, -4, 4, 1, '#c8c0a0'); }
      else if (sh === 'wheel') { b.strokeStyle = col; b.lineWidth = 1.5; b.beginPath(); b.arc(X, Y, 3, 0, TAU); b.stroke(); R(-3, 0, 6, 1); }
      else if (sh === 'gift') { R(-3, -3, 6, 6); R(-1, -3, 2, 6, '#ffe14a'); R(-3, -1, 6, 2, '#ffe14a'); }
      else if (sh === 'axle') { R(-5, -1, 10, 2); R(-5, -2, 2, 4, '#5a5e66'); R(3, -2, 2, 4, '#5a5e66'); }
      else if (sh === 'dryer') { R(-3, -2, 5, 3); R(-1, 1, 2, 2); }
      else if (sh === 'teeth') { R(-2, -1, 4, 2); R(-2, 0, 4, 1, '#e86a7a'); }
      else if (sh === 'mask') { R(-2, -3, 4, 5); R(-1, -2, 1, 1, '#2a2a2a'); R(1, -2, 1, 1, '#2a2a2a'); R(-1, 0, 2, 1, '#2a2a2a'); }
      else if (sh === 'flask') { R(-2, -2, 4, 4); R(-1, -3, 2, 1, '#6a6a6a'); }
      else if (sh === 'kettle') { R(-3, -2, 6, 4); R(3, -1, 2, 1); R(-1, -3, 2, 1, '#2a2a2a'); }
      else if (sh === 'fish') { R(-3, -1, 5, 2); R(2, -2, 2, 4); }
      else R(-2, -2, 4, 4);
    }
    function dTool(b, k, X, Y) {
      if (k === 'flash' || k === 'pro') { b.fillStyle = k === 'pro' ? '#2a2c30' : '#c8b048'; b.fillRect(X - 3, Y - 1, 5, 3); b.fillStyle = '#d8d8d8'; b.fillRect(X + 2, Y - 2, 2, 5); }
      else if (k === 'shovel') { b.fillStyle = '#7a5a3a'; b.fillRect(X - 4, Y, 6, 1); b.fillStyle = '#9aa0a8'; b.fillRect(X + 2, Y - 2, 3, 5); }
      else if (k === 'stun') { b.fillStyle = '#3a6a3a'; b.fillRect(X - 2, Y - 2, 4, 4); b.fillStyle = '#ffe14a'; b.fillRect(X - 1, Y - 3, 2, 1); }
    }
    const dItem = (b, it, X, Y) => it.k === 'scrap' ? dScrap(b, it.s, X, Y) : dTool(b, it.s, X, Y);
    function dPlayer(b, p, X, Y) {
      const f = p.f, c = Math.cos(f), s = Math.sin(f), ws = Math.sin((p.walk || 0) * 6) * 1.5;
      b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.ellipse(X, Y + 3, 5, 2.5, 0, 0, TAU); b.fill();
      if (p.dead) { b.fillStyle = '#8a1a1a'; b.beginPath(); b.ellipse(X, Y + 1, 6, 4, 0.3, 0, TAU); b.fill(); b.fillStyle = SUITS[p.ci % 4]; b.fillRect(X - 4, Y - 2, 8, 4); b.fillStyle = '#2a3040'; b.fillRect(X + 2, Y - 2, 3, 3); return; }
      b.fillStyle = '#2a2018'; b.fillRect(X - s * 2 + c * ws - 1, Y + c * 2 + s * ws - 1, 2, 2); b.fillRect(X + s * 2 - c * ws - 1, Y - c * 2 - s * ws - 1, 2, 2);
      b.fillStyle = '#5a4a3a'; b.fillRect(X - c * 4 - 2, Y - s * 4 - 2, 4, 4);
      b.fillStyle = '#7a3a14'; b.beginPath(); b.arc(X, Y, 4.5, 0, TAU); b.fill();
      b.fillStyle = SUITS[p.ci % 4]; b.beginPath(); b.arc(X, Y, 3.8, 0, TAU); b.fill();
      b.fillStyle = '#f2a050'; b.fillRect(X - 2, Y - 3, 2, 1);
      b.fillStyle = '#d8d0c0'; b.beginPath(); b.arc(X + c * 1.2, Y + s * 1.2, 2.6, 0, TAU); b.fill();
      b.fillStyle = '#1a2a3a'; b.beginPath(); b.arc(X + c * 2.6, Y + s * 2.6, 1.6, 0, TAU); b.fill(); b.fillStyle = '#7ab8d8'; b.fillRect(Math.round(X + c * 2.6 - 1), Math.round(Y + s * 2.6 - 1), 1, 1);
      b.fillStyle = STRIPE[p.ci % 4]; b.fillRect(Math.round(X - c * 0.5), Math.round(Y - s * 0.5) - 1, 1, 1);
      const it = heldIt(p); if (it) { const two = it.k === 'scrap' && SCRAP[it.s][4]; const hx = X + c * (two ? 5 : 4.5) - s * (two ? 0 : 3), hy = Y + s * (two ? 5 : 4.5) + c * (two ? 0 : 3); dItem(b, it, Math.round(hx), Math.round(hy)); }
      if (p.leech) { b.fillStyle = '#8a2a3a'; b.beginPath(); b.ellipse(X, Y - 1, 5, 4, 0, 0, TAU); b.fill(); b.fillStyle = '#c84a5a'; for (let k = 0; k < 6; k++) b.fillRect(X - 5 + k * 2, Y + 2 + (k % 2), 1, 2); }
    }
    function dMon(b, m, X, Y) {
      const f = m.f || 0, c = Math.cos(f), s = Math.sin(f), t = G.t;
      b.save(); b.translate(X, Y);
      if (m.t === 'snatch') { b.fillStyle = 'rgba(0,0,0,.3)'; b.beginPath(); b.ellipse(0, 3, 5, 2, 0, 0, TAU); b.fill(); b.rotate(f); b.strokeStyle = '#3a2a10'; b.lineWidth = 1; b.beginPath(); for (let k = -1; k <= 1; k++) { const w = Math.sin(t * 16 + k) * 1.5; b.moveTo(k * 2, 0); b.lineTo(k * 2 + w, -5); b.moveTo(k * 2, 0); b.lineTo(k * 2 - w, 5); } b.stroke(); b.fillStyle = m.st === 'angry' ? '#ff8a2a' : '#e8c23a'; b.beginPath(); b.ellipse(0, 0, 5, 4, 0, 0, TAU); b.fill(); b.fillStyle = '#a07a1a'; b.fillRect(-4, -0.5, 8, 1); b.fillStyle = '#3a2a10'; b.beginPath(); b.arc(4, 0, 2.2, 0, TAU); b.fill(); b.fillStyle = '#ff3a3a'; b.fillRect(5, -1.5, 1, 1); b.fillRect(5, 0.5, 1, 1); }
      else if (m.t === 'crawl') { b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.ellipse(0, 3, 7, 3, 0, 0, TAU); b.fill(); b.rotate(f); const w = Math.sin(t * 14) * 2; b.fillStyle = '#8a8a8a'; b.fillRect(2 + w * 0.3, -7, 5, 3); b.fillRect(2 - w * 0.3, 4, 5, 3); b.fillStyle = '#b0aaa0'; b.beginPath(); b.ellipse(-1, 0, 6, 5, 0, 0, TAU); b.fill(); b.fillStyle = '#d8d0c0'; b.beginPath(); b.arc(4, 0, 3, 0, TAU); b.fill(); b.fillStyle = '#3a0a0a'; b.fillRect(6, -2, 2, 4); b.fillStyle = '#f0e8d8'; b.fillRect(6, -2, 1, 1); b.fillRect(6, 1, 1, 1); }
      else if (m.t === 'lurk') { b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.ellipse(0, 3, 6, 3, 0, 0, TAU); b.fill(); b.fillStyle = '#1a2a1e'; b.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, r = 5 + (k % 2) * 2; b.lineTo(Math.cos(a) * r, Math.sin(a) * r - 1); } b.fill(); b.fillStyle = '#2e4a32'; b.beginPath(); b.arc(c * 1.5, s * 1.5 - 1, 3, 0, TAU); b.fill(); }
      else if (m.t === 'manq') { b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.ellipse(0, 3, 5, 2.5, 0, 0, TAU); b.fill(); b.strokeStyle = '#8a8a90'; b.lineWidth = 1; b.beginPath(); for (let k = 0; k < 5; k++) { b.moveTo(-3, 3 - k * 1.6); b.lineTo(3, 2.2 - k * 1.6); } b.stroke(); b.fillStyle = '#e8d8c0'; b.beginPath(); b.arc(0, -6 + (m.moving ? Math.sin(t * 30) : 0), 4, 0, TAU); b.fill(); b.fillStyle = '#2a1a1a'; b.fillRect(-2 + c, -7, 1, 1); b.fillRect(1 + c, -7, 1, 1); b.fillStyle = '#c84a4a'; b.fillRect(-2 + c, -5, 4, 1); b.fillStyle = '#3a3a40'; b.fillRect(-3, 2, 6, 2); }
      else if (m.t === 'leech') { if (m.st === 'ceil') { b.globalAlpha = 0.28; b.fillStyle = '#2a0a12'; b.beginPath(); b.ellipse(0, 0, 5, 4, 0, 0, TAU); b.fill(); b.globalAlpha = 1; } else if (m.st !== 'on') { b.rotate(f); b.fillStyle = '#8a2a3a'; for (let k = 0; k < 5; k++) { b.beginPath(); b.arc(-k * 2.2, Math.sin(t * 10 + k) * 1, 2.4 - k * 0.3, 0, TAU); b.fill(); } b.fillStyle = '#c84a5a'; for (let k = 0; k < 5; k++) { b.fillRect(-k * 2.2, -3, 1, 6); } } }
      else if (m.t === 'hound') { b.fillStyle = 'rgba(0,0,0,.4)'; b.beginPath(); b.ellipse(0, 3, 9, 3.5, 0, 0, TAU); b.fill(); b.rotate(f); const w = Math.sin(t * (m.st === 'hunt' ? 22 : 9)) * 2; b.fillStyle = '#4a1a14'; b.fillRect(-6 + w, -4, 2, 2); b.fillRect(-6 - w, 3, 2, 2); b.fillRect(3 - w, -4, 2, 2); b.fillRect(3 + w, 3, 2, 2); b.fillStyle = '#7a2a20'; b.beginPath(); b.ellipse(-1, 0, 7, 3.5, 0, 0, TAU); b.fill(); b.fillStyle = '#9a3a2a'; b.beginPath(); b.ellipse(6, 0, 3.5, 3, 0, 0, TAU); b.fill(); b.fillStyle = '#f0e0d0'; for (let k = -2; k <= 2; k++) b.fillRect(8, k, 1, 1); b.fillStyle = '#2a0a08'; b.fillRect(7, -1, 3, 2); }
      if (m.stunned || m.stun > 0) { b.setTransform(1, 0, 0, 1, X, Y); b.fillStyle = '#ffe14a'; for (let k = 0; k < 3; k++) { const a = t * 6 + k * 2.1; b.fillRect(Math.round(Math.cos(a) * 5), Math.round(-8 + Math.sin(a) * 2), 1, 1); } }
      b.restore();
    }
    /* ---------- light: line-of-sight polygons cut out of a darkness mask ---------- */
    function polyAt(a, x, y, a0, a1, r, n) { const P = []; for (let i = 0; i <= n; i++) { const an = a0 + (a1 - a0) * i / n, d = ray(a, x, y, an, r); P.push([x + Math.cos(an) * d, y + Math.sin(an) * d]); } return P; }
    function cut(L, P, cx, cy, r, alpha, inner) {
      const [sx, sy] = B2(cx, cy), R0 = r * T; const g = L.createRadialGradient(sx, sy, R0 * (inner || 0.1), sx, sy, R0); g.addColorStop(0, 'rgba(0,0,0,' + alpha + ')'); g.addColorStop(0.7, 'rgba(0,0,0,' + alpha * 0.75 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      L.fillStyle = g; L.beginPath(); const [x0, y0] = B2(cx, cy); L.moveTo(x0, y0); for (const q of P) { const [qx, qy] = B2(q[0], q[1]); L.lineTo(qx, qy); } L.closePath(); L.fill();
    }
    let VA = 'o';
    function darkness() {
      if (VA === 'i') return 0.97;
      if (DAY.wx === 'ECLIPSE') return 0.88;
      const h = hour(); return h < 16 ? 0 : h < 19.5 ? (h - 16) / 3.5 * 0.86 : 0.88;
    }
    function drawLights(b) {
      const dk = darkness(); if (dk < 0.02) return;
      if (!G.lm) { const [o, c] = mkc(G.bw, G.bh); G.lm = o; G.lmc = c; }
      const L = G.lmc; L.globalCompositeOperation = 'source-over'; L.clearRect(0, 0, G.bw, G.bh);
      L.fillStyle = VA === 'i' ? 'rgba(4,4,8,' + dk + ')' : 'rgba(6,8,22,' + dk + ')'; L.fillRect(0, 0, G.bw, G.bh);
      L.globalCompositeOperation = 'destination-out';
      const vw = G.pw / T / 2 + 6, vh = G.ph / T / 2 + 6, onS = (x, y, r) => Math.abs(x - G.camX) < vw + r && Math.abs(y - G.camY) < vh + r;
      for (const p of players) {
        if (p.a !== VA || p.dead) continue;
        if (!onS(p.x, p.y, 12)) continue;
        cut(L, polyAt(p.a, p.x, p.y, 0, TAU, 1.7, 20), p.x, p.y, 1.7, p === me ? 0.85 : 0.6);
        const lt = lightOf(p); if (lt) { const fl = lt.dim ? 0.55 : 1; cut(L, polyAt(p.a, p.x, p.y, p.f - lt.cone, p.f + lt.cone, lt.range, 22), p.x, p.y, lt.range, fl, 0.02); }
      }
      if (VA === 'i') for (const l of MAPS.i.lamps) { if (!onS(l.x, l.y, l.r)) continue; const fk = l.fl ? (Math.sin(G.t * 13 + l.ph) > -0.6 || Math.sin(G.t * 2.1 + l.ph) > 0.2 ? 1 : 0.15) : 1; if (fk < 0.2) continue; cut(L, polyAt('i', l.x, l.y, 0, TAU, l.r, 28), l.x, l.y, l.r, (l.em ? 0.5 : 0.8) * fk); }
      else { const S = MAPS.o.ship; cut(L, polyAt('o', (S.x0 + S.x1) / 2 + 0.5, (S.y0 + S.y1) / 2 + 0.5, 0, TAU, 5, 28), (S.x0 + S.x1) / 2 + 0.5, (S.y0 + S.y1) / 2 + 0.5, 5, 0.9); const D0 = MAPS.o.mainDoor; cut(L, polyAt('o', D0.x - 0.6, D0.y, 0, TAU, 3, 16), D0.x - 0.6, D0.y, 3, 0.7); }
      for (const f of G.fx) if (f.k === 'ring' && f.a === VA) { const k = 1 - f.t / 0.6; if (k > 0) cut(L, polyAt(f.a, f.x, f.y, 0, TAU, 5, 16), f.x, f.y, 5, k); }
      for (const f of G.fx) if (f.k === 'flashb' && f.a === VA) { const k = 1 - f.t / 0.8; if (k > 0) cut(L, polyAt(f.a, f.x, f.y, 0, TAU, 7, 20), f.x, f.y, 7, k); }
      b.drawImage(G.lm, 0, 0);
      /* warm/cold light tint on top */
      b.save(); b.globalCompositeOperation = 'lighter';
      if (VA === 'i') for (const l of MAPS.i.lamps) { if (!onS(l.x, l.y, l.r)) continue; const [sx, sy] = B2(l.x, l.y), R0 = l.r * T * 0.8; const g = b.createRadialGradient(sx, sy, 0, sx, sy, R0); g.addColorStop(0, rgbaH(l.c, l.em ? 0.22 : 0.12)); g.addColorStop(1, rgbaH(l.c, 0)); b.fillStyle = g; b.fillRect(sx - R0, sy - R0, R0 * 2, R0 * 2); }
      b.restore();
    }
    const rgbaH = (h, a) => { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
    function visibleTo(x, y) { /* is a world point lit for me? (used to hide monsters in the dark) */
      const dk = darkness(); if (dk < 0.3) return 1;
      let v = 0;
      for (const p of players) { if (p.dead || p.a !== VA) continue; const d = Math.hypot(x - p.x, y - p.y); if (d < 1.8 && los(VA, p.x, p.y, x, y)) v = Math.max(v, 1 - d / 2.2); const lt = lightOf(p); if (lt && d < lt.range && Math.abs(angD(Math.atan2(y - p.y, x - p.x), p.f)) < lt.cone && los(VA, p.x, p.y, x, y)) v = Math.max(v, (lt.dim ? 0.6 : 1) * (1 - d / (lt.range + 1))); }
      if (VA === 'i') for (const l of MAPS.i.lamps) { const d = Math.hypot(x - l.x, y - l.y); if (d < l.r && los('i', l.x, l.y, x, y)) v = Math.max(v, 1 - d / l.r); }
      return v;
    }
    /* ---------- the world, into the pixel buffer ---------- */
    const viewP = () => (!me.dead ? me : players.find(p => !p.dead && p.pid === G.specId) || players.find(p => !p.dead) || me);
    function drawWorld(b) {
      const V = viewP(); VA = V.a; const M = mapOf(VA), mo = DAY.mo;
      b.fillStyle = VA === 'i' ? '#0a0a0c' : mo.rock; b.fillRect(0, 0, G.bw, G.bh);
      let sx = 0, sy = 0; if (G.shake > 0) { sx = Math.round((Math.random() - 0.5) * G.shake * 5); sy = Math.round((Math.random() - 0.5) * G.shake * 5); }
      const ox = Math.round(G.camX * T - G.pw / 2 - G.px) - sx, oy = Math.round(G.camY * T - G.ph / 2 - G.py) - sy;
      b.drawImage(VA === 'i' ? G.mi : G.mo, -ox, -oy);
      const P = (x, y) => [Math.round(x * T - ox), Math.round(y * T - oy)];
      const vis = (x, y) => Math.abs(x - G.camX) < G.pw / T / 2 + 2 && Math.abs(y - G.camY) < G.ph / T / 2 + 2;
      if (VA === 'i') {
        for (const d of doors) { if (!vis(d.x, d.y)) continue; const [X, Y] = P(d.x, d.y); if (d.open) { b.fillStyle = '#5a5e66'; if (d.v) b.fillRect(X - 1, Y, 2, T * 2); else b.fillRect(X, Y - 1, T * 2, 2); } else { b.fillStyle = '#6a6e76'; if (d.v) { b.fillRect(X + 3, Y, 6, T * 2); b.fillStyle = '#8a8e96'; b.fillRect(X + 3, Y, 6, 2); b.fillStyle = '#ffb03a'; b.fillRect(X + 5, Y + T - 1, 2, 2); } else { b.fillRect(X, Y + 2, T * 2, 8); b.fillStyle = '#8a8e96'; b.fillRect(X, Y + 2, T * 2, 2); b.fillStyle = '#ffb03a'; b.fillRect(X + T - 1, Y + 5, 2, 2); } } }
        for (const m of mines) { if (m.boom >= 0 || !vis(m.x, m.y)) continue; const [X, Y] = P(m.x, m.y); b.fillStyle = '#2a2c30'; b.beginPath(); b.arc(X, Y, 3, 0, TAU); b.fill(); b.fillStyle = '#4a4e56'; b.fillRect(X - 1, Y - 1, 2, 2); }
        for (const t of turrets) { if (!vis(t.x, t.y)) continue; const [X, Y] = P(t.x, t.y); b.fillStyle = '#3a3e46'; b.fillRect(X - 4, Y - 4, 8, 8); b.fillStyle = '#5a5e66'; b.fillRect(X - 3, Y - 3, 6, 2); b.strokeStyle = '#2a2c30'; b.lineWidth = 3; b.beginPath(); b.moveTo(X, Y); b.lineTo(X + Math.cos(t.aim) * 7, Y + Math.sin(t.aim) * 7); b.stroke(); b.lineWidth = 1; }
      } else {
        const S = MAPS.o.ship, [tX, tY] = P(S.term.x, S.term.y); b.fillStyle = '#2a2c32'; b.fillRect(tX - 5, tY - 5, 10, 8); b.fillStyle = Math.floor(G.t * 2) % 2 ? '#3aff7a' : '#2ad86a'; b.fillRect(tX - 4, tY - 4, 8, 5);
        const [lX, lY] = P(S.lever.x, S.lever.y); b.fillStyle = '#3a3e46'; b.fillRect(lX - 4, lY - 3, 8, 6); b.fillStyle = '#c83a2a'; b.fillRect(lX - 1, lY - 6 + (DAY.leaving >= 0 ? 5 : 0), 2, 5); b.fillStyle = '#ff5a3a'; b.fillRect(lX - 2, lY - 7 + (DAY.leaving >= 0 ? 5 : 0), 4, 2);
        const [cX, cY] = P(S.charge.x, S.charge.y); b.fillStyle = '#3a3e46'; b.fillRect(cX - 4, cY - 4, 8, 8); b.fillStyle = '#ffd23a'; b.fillRect(cX - 1, cY - 3, 2, 6);
        for (let k = 0; k < 3; k++) { const [X, Y] = P(S.x0 + 0.5 + k * 4, S.y0 + 0.5); b.fillStyle = Math.floor(G.t * 1.5 + k) % 3 ? '#5a1a10' : '#ff3a1a'; b.fillRect(X - 1, Y - 1, 2, 2); }
      }
      /* items, monsters, players (back to front) */
      const ents = [];
      for (const it of items) if (it.a === VA && it.h == null && it.m == null && vis(it.x, it.y)) ents.push([it.y, 0, it]);
      for (const m of mons) if (m.a === VA && !m.dead && vis(m.x, m.y)) ents.push([m.y + (m.t === 'leech' && m.st === 'ceil' ? 99 : 0), 1, m]);
      for (const p of players) if (p.a === VA && vis(p.x, p.y)) ents.push([p.y, 2, p]);
      ents.sort((a, c) => a[0] - c[0]);
      for (const [, k, e] of ents) {
        const [X, Y] = P(e.x, e.y);
        if (k === 0) { b.fillStyle = 'rgba(0,0,0,.35)'; b.fillRect(X - 3, Y + 2, 6, 2); dItem(b, e, X, Y); if (G.scanT > 0 && G.scans.some(q => q.id === e.id)) { b.strokeStyle = 'rgba(120,255,160,.8)'; b.strokeRect(X - 5.5, Y - 5.5, 11, 11); } }
        else if (k === 1) { const v = visibleTo(e.x, e.y); if (v < 0.08 && !(e.t === 'leech' && e.st === 'on')) continue; b.globalAlpha = Math.min(1, v * 1.4 + 0.15); dMon(b, e, X, Y); if (e.carry) { const it = items.find(i => i.id === e.carry); if (it) dItem(b, it, X, Y - 6); } b.globalAlpha = 1; }
        else dPlayer(b, e, X, Y);
      }
      for (const f of G.fx) { if (f.a !== VA) continue; const [X, Y] = P(f.x, f.y);
        if (f.k === 'p') { b.globalAlpha = Math.max(0, 1 - f.t / f.life); b.fillStyle = f.c; b.fillRect(X, Y, 2, 2); b.globalAlpha = 1; }
        else if (f.k === 'throw') { const k = Math.min(1, f.t / 0.6), [X0, Y0] = P(f.x0 + (f.x - f.x0) * k, f.y0 + (f.y - f.y0) * k - Math.sin(k * Math.PI) * 1.2); b.fillStyle = '#3a6a3a'; b.fillRect(X0 - 1, Y0 - 1, 3, 3); }
        else if (f.k === 'swing') { b.strokeStyle = 'rgba(255,255,255,' + (1 - f.t / 0.25) + ')'; b.beginPath(); b.arc(X, Y, 12, f.f - 0.9, f.f + 0.9); b.stroke(); } }
      /* weather (outside) */
      if (VA === 'o') {
        if (DAY.wx === 'RAIN') { b.strokeStyle = 'rgba(170,200,230,.45)'; b.beginPath(); for (let k = 0; k < 70; k++) { const x = (hsh(k, 1, 4) * G.bw + G.t * 60) % G.bw, y = (hsh(k, 2, 4) * G.bh + G.t * 300 + k * 13) % G.bh; b.moveTo(x, y); b.lineTo(x - 2, y + 6); } b.stroke(); b.fillStyle = 'rgba(20,30,50,.18)'; b.fillRect(0, 0, G.bw, G.bh); }
        if (DAY.wx === 'FOG' || DAY.wx === 'DUST') { const [X, Y] = P(V.x, V.y), g = b.createRadialGradient(X, Y, T * 2.5, X, Y, T * 9); const fc = DAY.wx === 'DUST' ? '200,140,90' : '170,175,185'; g.addColorStop(0, 'rgba(' + fc + ',0)'); g.addColorStop(1, 'rgba(' + fc + ',.92)'); b.fillStyle = g; b.fillRect(0, 0, G.bw, G.bh); }
        const h = hour(); if (h > 15 && DAY.wx !== 'ECLIPSE') { b.fillStyle = 'rgba(255,110,40,' + Math.min(0.18, (h - 15) * 0.06) * (h > 19 ? 0 : 1) + ')'; b.fillRect(0, 0, G.bw, G.bh); }
      }
      drawLights(b);
      /* things that glow in the dark */
      if (VA === 'i') {
        for (const m of mines) { if (m.boom >= 0 || !vis(m.x, m.y)) continue; const [X, Y] = P(m.x, m.y); if (m.on || Math.floor(G.t * 1.2 + m.id) % 2) { b.fillStyle = m.on ? '#ff2a1a' : '#c81a10'; b.fillRect(X - 1, Y - 1, 2, 2); } }
        for (const t of turrets) { if (!vis(t.x, t.y)) continue; const [X, Y] = P(t.x, t.y); b.fillStyle = t.off > 0 ? '#3a3a3a' : t.tr ? '#ff2a1a' : '#ffb03a'; b.fillRect(X - 1, Y - 1, 2, 2); if (t.tr && t.off <= 0) { const d = ray('i', t.x, t.y, t.aim, 10); b.strokeStyle = 'rgba(255,40,30,.65)'; b.beginPath(); b.moveTo(X + 0.5, Y + 0.5); b.lineTo(X + 0.5 + Math.cos(t.aim) * d * T, Y + 0.5 + Math.sin(t.aim) * d * T); b.stroke(); } }
        const ex = p0 => { const [X, Y] = P(p0.x, p0.y); if (!vis(p0.x, p0.y)) return; b.fillStyle = 'rgba(58,255,122,.12)'; b.beginPath(); b.arc(X, Y, 9, 0, TAU); b.fill(); b.fillStyle = '#3aff7a'; b.fillRect(X - 3, Y - 1, 6, 2); b.fillRect(X - 1, Y - 3, 2, 1); };
        ex(MAPS.i.entr); ex(MAPS.i.fire);
        for (const m of mons) { if (m.a !== 'i' || m.t !== 'lurk' || !vis(m.x, m.y)) continue; const d = Math.hypot(m.x - V.x, m.y - V.y); if (d > 7) continue; const [X, Y] = P(m.x, m.y), c = Math.cos(m.f), s = Math.sin(m.f); b.fillStyle = 'rgba(220,255,200,' + (0.25 + 0.5 * (1 - d / 7)) + ')'; b.fillRect(Math.round(X + c * 3 - s * 1.5), Math.round(Y + s * 3 + c * 1.5) - 1, 1, 1); b.fillRect(Math.round(X + c * 3 + s * 1.5), Math.round(Y + s * 3 - c * 1.5) - 1, 1, 1); }
      } else {
        const S = MAPS.o.ship; for (let k = 0; k < 3; k++) { if (Math.floor(G.t * 1.5 + k) % 3) continue; const [X, Y] = P(S.x0 + 0.5 + k * 4, S.y0 + 0.5); b.fillStyle = '#ff3a1a'; b.fillRect(X - 1, Y - 1, 2, 2); }
        const D0 = MAPS.o.mainDoor, [X, Y] = P(D0.x - 0.2, D0.y - 1.4); b.fillStyle = '#ffe8a0'; b.fillRect(X - 1, Y, 3, 1);
      }
      if (G.fade > 0) { b.fillStyle = 'rgba(0,0,0,' + G.fade + ')'; b.fillRect(0, 0, G.bw, G.bh); }
    }
    /* ---------- HUD + screens (crisp, on the main canvas) ---------- */
    const toast = s => { G.toast = { s, t: 2.4 }; };
    function T2(c, s, x, y, sz, col, al, glow, mw) { c.font = F(sz); if (mw) { const tw = c.measureText(s).width; if (tw > mw) { sz *= mw / tw; c.font = F(sz); } } c.textAlign = al || 'left'; c.textBaseline = 'middle'; if (glow) { c.shadowColor = col; c.shadowBlur = glow; } c.fillStyle = col; c.fillText(s, x, y); if (glow) c.shadowBlur = 0; }
    function btn(c, b, label, on, col) { col = col || AMB; c.fillStyle = on ? rgbaH(col, 0.85) : 'rgba(10,8,6,.55)'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); c.strokeStyle = rgbaH(col, 0.8); c.lineWidth = 2; c.stroke(); T2(c, label, b.x, b.y + 1, Math.max(10, b.r * (label.length > 5 ? 0.42 : 0.55)), on ? '#1a0e06' : col, 'center'); }
    function box(c, b, label, hot, col) { col = col || TERM; c.fillStyle = hot ? rgbaH(col, 0.9) : 'rgba(0,0,0,.35)'; c.fillRect(b.x, b.y, b.w, b.h); c.strokeStyle = rgbaH(col, 0.9); c.lineWidth = 1.5; c.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1); T2(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, Math.min(22, b.h * 0.6), hot ? '#04140a' : col, 'center'); }
    const clockS = () => { const h = hour(), H = Math.floor(h), m = Math.floor((h - H) * 60 / 5) * 5; return ((H % 12) || 12) + ':' + String(m).padStart(2, '0') + (H < 12 || H >= 24 ? ' AM' : ' PM'); };
    function scanlines(c) {
      if (!G.scan0 || G.scan0.width !== self.W) { const [o, x] = mkc(self.W, 4); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, 0, self.W, 1); x.fillRect(0, 2, self.W, 1); G.scan0 = o; G.scanP = c.createPattern(o, 'repeat'); }
      c.fillStyle = G.scanP; c.fillRect(-self.ox, -self.oy, self.W, self.H);
      const g = c.createRadialGradient(self.w / 2, self.h / 2, Math.min(self.w, self.h) * 0.35, self.w / 2, self.h / 2, Math.max(self.w, self.h) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(-self.ox, -self.oy, self.W, self.H);
    }
    function drawHUD(c) {
      const w = self.w, h = self.h, p = me, V = viewP();
      /* health + stamina */
      const hx = 12, hy = 14;
      c.strokeStyle = rgbaH(AMB, 0.9); c.lineWidth = 2; c.beginPath(); c.arc(hx + 10, hy + 6, 6, 0, TAU); c.stroke(); c.strokeRect(hx + 3, hy + 13, 14, 16); c.strokeRect(hx + 4, hy + 30, 5, 10); c.strokeRect(hx + 11, hy + 30, 5, 10);
      const hpk = p.hp / 100; c.fillStyle = hpk > 0.5 ? rgbaH(AMB, 0.85) : 'rgba(255,60,40,.9)'; c.fillRect(hx + 4, hy + 14 + 14 * (1 - hpk), 12, 14 * hpk);
      T2(c, Math.ceil(p.hp) + '', hx + 30, hy + 10, 20, AMB, 'left', 6);
      c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(hx + 30, hy + 24, 60, 5); c.fillStyle = AMB2; c.fillRect(hx + 30, hy + 24, 60 * p.sta, 5);
      const wt = weight(p); if (wt > 0) T2(c, wt + ' LB', hx + 30, hy + 38, 14, rgbaH(AMB, 0.8));
      /* clock + quota */
      T2(c, clockS(), w - 12, 16, 22, AMB, 'right', 6);
      T2(c, DAY.mo.n.split('-')[1] + (DAY.wx !== 'CLEAR' ? ' · ' + DAY.wx : ''), w - 12, 34, 13, rgbaH(AMB, 0.75), 'right', 0, w * 0.45);
      T2(c, 'QUOTA $' + RUN.quota + ' · DAY ' + (4 - RUN.days) + '/3', w - 12, 48, 13, rgbaH(AMB, 0.75), 'right', 0, w * 0.45);
      /* inventory */
      G.slots.forEach((b, i) => {
        c.fillStyle = 'rgba(10,8,6,.5)'; c.fillRect(b.x, b.y, b.w, b.h); c.strokeStyle = i === p.sel ? AMB : rgbaH(AMB, 0.35); c.lineWidth = i === p.sel ? 2.5 : 1.5; c.strokeRect(b.x, b.y, b.w, b.h);
        const id = p.inv[i], it = id && items.find(q => q.id === id); if (it) { c.save(); c.imageSmoothingEnabled = false; c.translate(b.x + b.w / 2, b.y + b.h / 2); c.scale(b.w / 16, b.w / 16); dItem(c, it, 0, 0); c.restore(); if (it.k === 'tool' && it.bat != null && TOOL[it.s].bat) { c.fillStyle = it.bat > 20 ? '#7dff9a' : '#ff5a3a'; c.fillRect(b.x + 3, b.y + b.h - 5, (b.w - 6) * it.bat / TOOL[it.s].bat, 2); } }
        if (G.kb) T2(c, String(i + 1), b.x + 3, b.y + 7, 11, rgbaH(AMB, 0.6));
      });
      const it = heldIt(p), sb = G.slots[p.sel]; if (it) { T2(c, it.k === 'scrap' ? SCRAP[it.s][0] : TOOL[it.s].n, sb.x + sb.w + 8, sb.y + sb.h / 2 - 7, 15, AMB, 'left', 4, w * 0.5); T2(c, it.k === 'scrap' ? '$' + it.v + (SCRAP[it.s][4] ? '  2 HANDS' : '') : (it.s === 'flash' || it.s === 'pro' ? (p.light ? 'ON' : 'OFF') : ''), sb.x + sb.w + 8, sb.y + sb.h / 2 + 8, 13, AMB2, 'left'); }
      /* scan labels */
      if (G.scanT > 0) { for (const s0 of G.scans) { const q = items.find(i => i.id === s0.id); if (!q || q.h != null) continue; const [bx, by] = B2(q.x, q.y), X = (bx - G.px) * G.s, Y = (by - G.py) * G.s - 26; const lab = SCRAP[q.s][0], val = '$' + q.v; c.font = F(14); const tw = Math.max(c.measureText(lab).width, c.measureText(val).width) + 10; c.fillStyle = 'rgba(0,30,10,.75)'; c.fillRect(X - tw / 2, Y - 14, tw, 28); c.strokeStyle = 'rgba(120,255,160,.85)'; c.strokeRect(X - tw / 2 + 0.5, Y - 13.5, tw - 1, 27); T2(c, lab, X, Y - 6, 13, '#a0ffc0', 'center'); T2(c, val, X, Y + 7, 14, '#ffffff', 'center'); }
        const k = 1 - G.scanT / 1.6, [mx, my] = B2(V.x, V.y); c.strokeStyle = 'rgba(120,255,160,' + (0.6 * (1 - k)) + ')'; c.lineWidth = 2; c.beginPath(); c.arc((mx - G.px) * G.s, (my - G.py) * G.s, k * 9 * T * G.s, 0, TAU); c.stroke(); }
      /* teammates' names */
      if (net) for (const q of players) { if (q === me || q.a !== VA) continue; const [bx, by] = B2(q.x, q.y); T2(c, q.name + (q.dead ? ' ✝' : ''), (bx - G.px) * G.s, (by - G.py) * G.s - 26, 13, q.dead ? '#ff6a5a' : STRIPE[q.ci % 4], 'center'); if (q.sayT > 0) T2(c, q.say, (bx - G.px) * G.s, (by - G.py) * G.s - 40, 14, '#ffffff', 'center'); }
      /* controls */
      if (!G.kb && !p.dead) {
        const u = useTarget(), B = G.btn, A = G.aimC;
        c.strokeStyle = rgbaH(AMB, 0.35); c.lineWidth = 2; c.setLineDash([5, 6]); c.beginPath(); c.arc(A.x, A.y, A.r, 0, TAU); c.stroke(); c.setLineDash([]);
        const af = G.aim && G.aim.on ? G.aim.f : p.f; c.fillStyle = rgbaH(AMB, G.aim && G.aim.on ? 0.7 : 0.3); c.beginPath(); c.arc(A.x + Math.cos(af) * A.r * 0.55, A.y + Math.sin(af) * A.r * 0.55, A.r * 0.3, 0, TAU); c.fill();
        T2(c, 'LOOK', A.x, A.y, 12, rgbaH(AMB, 0.55), 'center');
        btn(c, B.use, u ? u.l : 'USE', !!u); btn(c, B.item, it ? (it.k === 'tool' ? (it.s === 'shovel' ? 'SWING' : it.s === 'stun' ? 'THROW' : 'LIGHT') : SCRAP[it.s][5] === 'horn' ? 'HONK' : 'ITEM') : 'ITEM', false); btn(c, B.drop, 'DROP', false); btn(c, B.scan, 'SCAN', G.scanT > 0, '#7dff9a');
        if (G.stick) { const s = G.stick; c.strokeStyle = rgbaH(AMB, 0.4); c.lineWidth = 2; c.beginPath(); c.arc(s.x0, s.y0, G.stickR, 0, TAU); c.stroke(); let dx = s.x - s.x0, dy = s.y - s.y0; const l = Math.hypot(dx, dy); if (l > G.stickR) { dx *= G.stickR / l; dy *= G.stickR / l; } c.fillStyle = l > G.stickR * 0.92 ? rgbaH(AMB, 0.7) : rgbaH(AMB, 0.35); c.beginPath(); c.arc(s.x0 + dx, s.y0 + dy, G.stickR * 0.4, 0, TAU); c.fill(); }
        else if (DAY.clock < 15) { c.globalAlpha = 0.5 * (1 - DAY.clock / 15); T2(c, 'DRAG TO MOVE · PUSH FAR TO RUN', w * 0.27, h - 70, 13, AMB, 'center'); c.globalAlpha = 1; }
      } else if (G.kb && !p.dead) { const u = useTarget(); if (u) { const [bx, by] = B2(p.x, p.y); T2(c, '[E] ' + u.l, (bx - G.px) * G.s, (by - G.py) * G.s - 34, 16, AMB, 'center', 5); } }
      /* leech, lurker, hurt, flash, dead */
      if (p.leech) { c.fillStyle = 'rgba(40,0,8,.82)'; c.fillRect(-self.ox, -self.oy, self.W, self.H); c.strokeStyle = 'rgba(160,30,50,.6)'; c.lineWidth = 3; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(w / 2, h / 2); c.quadraticCurveTo(w / 2 + Math.cos(k) * w * 0.3, h / 2 + Math.sin(k * 1.7) * h * 0.3, w / 2 + Math.cos(k * 0.7) * w, h / 2 + Math.sin(k * 0.7) * h); c.stroke(); } T2(c, 'SHAKE IT OFF!', w / 2, h * 0.42, 34, '#ff8a9a', 'center', 8); T2(c, G.kb ? 'tap A and D fast' : 'wiggle the stick left and right', w / 2, h * 0.42 + 30, 16, '#ffc0c8', 'center'); }
      const lk = mons.find(m => m.t === 'lurk' && m.a === p.a && !p.dead && Math.hypot(m.x - p.x, m.y - p.y) < 4.5); if (lk) { const k = 1 - Math.hypot(lk.x - p.x, lk.y - p.y) / 4.5, beat = Math.pow(Math.abs(Math.sin(G.t * (3 + k * 4))), 8); const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.7); g.addColorStop(0, 'rgba(80,0,0,0)'); g.addColorStop(1, 'rgba(110,0,10,' + (0.25 + 0.4 * k) * (0.6 + 0.4 * beat) + ')'); c.fillStyle = g; c.fillRect(-self.ox, -self.oy, self.W, self.H); if (beat > 0.9 && !G.beatS) { G.beatS = 1; sfx(55, 0.08, 0.06 * k, 'sine'); } else if (beat < 0.5) G.beatS = 0; }
      if (G.hurt > 0) { c.fillStyle = 'rgba(200,20,10,' + G.hurt * 0.35 + ')'; c.fillRect(-self.ox, -self.oy, self.W, self.H); }
      if (G.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + G.flash + ')'; c.fillRect(-self.ox, -self.oy, self.W, self.H); }
      if (DAY.leaving >= 0 && !DAY.over) T2(c, 'SHIP LEAVING IN ' + Math.max(0, Math.ceil(DAY.leaving - DAY.clock)), w / 2, h * 0.2, 26, '#ff5a3a', 'center', 8);
      else if (hour() >= 23 && !DAY.over) T2(c, 'THE SHIP LEAVES AT MIDNIGHT', w / 2, h * 0.2, 20, '#ff5a3a', 'center', 8);
      if (p.dead && !G.res) { c.fillStyle = 'rgba(30,0,0,.35)'; c.fillRect(-self.ox, -self.oy, self.W, self.H); T2(c, 'YOU ARE DEAD', w / 2, h * 0.3, 40, '#ff4a3a', 'center', 10); T2(c, p.why || '', w / 2, h * 0.3 + 34, 18, '#ffb0a0', 'center'); if (V !== me) T2(c, 'SPECTATING ' + V.name + '  (tap to switch)', w / 2, h * 0.3 + 60, 15, AMB, 'center'); }
      if (G.banner) { const k = Math.min(1, G.banner.t, (4.5 - G.banner.t) * 3); c.globalAlpha = Math.max(0, k); T2(c, G.banner.s, w / 2, h * 0.36, 34, AMB, 'center', 10, w - 30); String(G.banner.sub).split('·').forEach((l, i) => T2(c, l.trim(), w / 2, h * 0.36 + 28 + i * 18, 15, AMB2, 'center', 0, w - 30)); c.globalAlpha = 1; }
      if (!p.dead && DAY.clock < 40 && !G.toast && !G.banner && !p.inv.some(id => { const q = id && items.find(i => i.id === id); return q && q.k === 'tool'; }) && items.some(i => i.k === 'tool' && i.h == null && inShip(i))) T2(c, 'GRAB THE GEAR ON THE SHIP FLOOR, THEN HEAD FOR THE FACILITY →', w / 2, h * 0.66, 15, AMB2, 'center', 4, w - 30);
      if (G.toast) { c.globalAlpha = Math.min(1, G.toast.t * 2); c.font = F(18); const tw = c.measureText(G.toast.s).width + 20; c.fillStyle = 'rgba(10,6,4,.75)'; c.fillRect(w / 2 - tw / 2, h * 0.62, tw, 26); T2(c, G.toast.s, w / 2, h * 0.62 + 13, 18, AMB, 'center'); c.globalAlpha = 1; }
      G.menuB = { x: 10, y: h - 34, w: 60, h: 24 }; c.strokeStyle = rgbaH(AMB, G.quit > 0 ? 1 : 0.4); c.lineWidth = 1.5; c.strokeRect(G.menuB.x, G.menuB.y, G.menuB.w, G.menuB.h); T2(c, G.quit > 0 ? 'SURE?' : 'QUIT', G.menuB.x + 30, G.menuB.y + 13, 14, rgbaH(AMB, G.quit > 0 ? 1 : 0.6), 'center');
    }
    /* the terminal: a green-text panel used in orbit and on the ship */
    function drawTerm(c, x, y, w, h, orbit) {
      c.fillStyle = 'rgba(2,12,6,.94)'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(125,255,154,.6)'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, w - 2, h - 2);
      T2(c, 'TERMINAL', x + 12, y + 18, 20, TERM, 'left', 6); T2(c, 'CREDITS $' + RUN.credits, x + w - 12, y + 18, 20, TERM, 'right', 6);
      c.fillStyle = 'rgba(125,255,154,.25)'; c.fillRect(x + 10, y + 32, w - 20, 1);
      const tabs = orbit ? [['moons', 'MOONS'], ['store', 'STORE']] : [['store', 'STORE'], ['close', 'CLOSE']];
      if (G.term === 'main') G.term = orbit ? 'moons' : 'store';
      const tw = (w - 30) / tabs.length; tabs.forEach(([k, l], i) => { const b = { x: x + 10 + i * (tw + 10), y: y + 40, w: tw, h: 28, k: 't:' + k }; box(c, b, l, G.term === k); G.mb.push(b); });
      let yy = y + 82;
      if (G.term === 'moons') {
        MOONS.forEach((m, i) => { const cur = RUN.moon === i, b = { x: x + 10, y: yy, w: w - 20, h: 34, k: 'm:' + i }; c.fillStyle = cur ? 'rgba(125,255,154,.18)' : 'rgba(0,0,0,0)'; c.fillRect(b.x, b.y, b.w, b.h); c.strokeStyle = 'rgba(125,255,154,.4)'; c.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1); T2(c, (cur ? '> ' : '  ') + m.n, b.x + 8, b.y + 12, 17, TERM, 'left', 0, b.w * 0.62); T2(c, 'RISK ' + m.risk + '  ·  ' + (m.cost ? '$' + m.cost : 'FREE'), b.x + 8, b.y + 26, 13, 'rgba(125,255,154,.7)'); T2(c, 'x' + m.mult.toFixed(1) + ' SCRAP', b.x + b.w - 8, b.y + 18, 14, 'rgba(125,255,154,.7)', 'right'); G.mb.push(b); yy += 40; });
        T2(c, net && !net.host ? 'THE HOST PICKS THE MOON' : 'TAP A MOON TO ROUTE THE SHIP', x + w / 2, yy + 8, 14, 'rgba(125,255,154,.6)', 'center');
      } else if (G.term === 'store') {
        SHOPK.forEach(k => { const T0 = TOOL[k], b = { x: x + 10, y: yy, w: w - 20, h: 30, k: 'b:' + k }, ok = RUN.credits >= T0.cost; c.strokeStyle = 'rgba(125,255,154,' + (ok ? 0.5 : 0.2) + ')'; c.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1); T2(c, T0.n, b.x + 8, b.y + 15, 17, ok ? TERM : 'rgba(125,255,154,.4)'); T2(c, '$' + T0.cost, b.x + b.w - 8, b.y + 15, 17, ok ? TERM : 'rgba(125,255,154,.4)', 'right'); G.mb.push(b); yy += 36; });
        T2(c, orbit ? (RUN.stash.length ? 'ON THE SHIP NEXT LANDING: ' + RUN.stash.length + ' ITEM' + (RUN.stash.length > 1 ? 'S' : '') : 'BOUGHT ITEMS ARRIVE ON THE SHIP') : 'BOUGHT ITEMS DROP ON THE SHIP FLOOR', x + w / 2, yy + 8, 13, 'rgba(125,255,154,.6)', 'center');
      }
    }
    function drawSpace(c, t, planet) {
      const X = -self.ox, Y = -self.oy, FW = self.W, FH = self.H;
      c.fillStyle = '#04050a'; c.fillRect(X, Y, FW, FH);
      for (let i = 0; i < 120; i++) { const sx = X + hsh(i, 1, 2) * FW, sy = Y + hsh(i, 2, 2) * FH, tw = 0.5 + 0.5 * Math.sin(t * 2 + i); c.fillStyle = 'rgba(255,255,255,' + (0.2 + 0.6 * tw * hsh(i, 3, 2)) + ')'; c.fillRect(Math.round(sx - (t * (2 + hsh(i, 4, 2) * 6)) % FW + FW) % FW + X, sy, 1.5, 1.5); }
      if (planet) { const R0 = Math.min(FW, FH) * 0.42, px = X + FW * 0.72, py = Y + FH * 0.72; const g = c.createRadialGradient(px - R0 * 0.35, py - R0 * 0.35, R0 * 0.1, px, py, R0); g.addColorStop(0, planet); g.addColorStop(1, '#05060c'); c.fillStyle = g; c.beginPath(); c.arc(px, py, R0, 0, TAU); c.fill(); c.strokeStyle = rgbaH(planet, 0.35); c.lineWidth = 6; c.beginPath(); c.arc(px, py, R0 + 3, Math.PI * 1.05, Math.PI * 1.75); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(px, py + (k - 2) * R0 * 0.3, R0 * Math.sqrt(1 - Math.pow((k - 2) * 0.3, 2)), R0 * 0.05, 0, 0, TAU); c.stroke(); } }
    }
    function drawShipFrame(c) {
      const X = -self.ox, Y = -self.oy, FW = self.W, FH = self.H;
      c.fillStyle = '#16171b'; c.fillRect(X, Y, FW, FH * 0.08); c.fillRect(X, Y + FH * 0.92, FW, FH * 0.08);
      c.strokeStyle = '#2a2c32'; c.lineWidth = 10; c.strokeRect(X + 5, Y + FH * 0.08, FW - 10, FH * 0.84);
      c.fillStyle = '#e8742a'; for (let x = X; x < X + FW; x += 28) { c.fillRect(x, Y + FH * 0.08 - 6, 14, 6); c.fillRect(x + 14, Y + FH * 0.92, 14, 6); }
    }
    function drawOrbit(c) {
      const w = self.w, h = self.h, mo = MOONS[RUN.moon]; G.mb = [];
      drawSpace(c, G.t, mo.sky); drawShipFrame(c);
      T2(c, 'IN ORBIT · ' + mo.n, 14, 26, 20, AMB, 'left', 6, w - 100);
      T2(c, 'QUOTA $' + RUN.quota + '  ·  SOLD $' + RUN.sold + '  ·  ' + RUN.days + ' DAY' + (RUN.days === 1 ? '' : 'S') + ' LEFT', 14, 46, 15, AMB2, 'left', 0, w - 28);
      const shipV = RUN.shipItems.filter(i => i.k === 'scrap').reduce((a, i) => a + i.v, 0); T2(c, 'SCRAP ON SHIP $' + shipV + (RUN.cycle ? '  ·  QUOTAS MET ' + RUN.cycle : ''), 14, 64, 15, AMB2);
      if (G.say) G.say.forEach((s, i) => T2(c, s, 14, 92 + i * 18, 15, 'rgba(255,200,150,.85)', 'left', 0, w - 28));
      const tw = Math.min(w - 24, 420), th = Math.min(h * 0.5, 330), tx = (w - tw) / 2, ty = Math.max(150, h * 0.36);
      drawTerm(c, tx, ty, tw, th, true);
      const lb = { x: (w - Math.min(300, w - 40)) / 2, y: ty + th + 14, w: Math.min(300, w - 40), h: 46, k: 'land' };
      if (!net || net.host) { c.fillStyle = 'rgba(200,50,30,.9)'; c.fillRect(lb.x, lb.y, lb.w, lb.h); c.strokeStyle = '#ffb08a'; c.lineWidth = 2; c.strokeRect(lb.x + 1, lb.y + 1, lb.w - 2, lb.h - 2); T2(c, 'PULL LEVER · LAND', lb.x + lb.w / 2, lb.y + lb.h / 2 + 1, 24, '#fff0e0', 'center', 6); G.mb.push(lb); }
      else T2(c, 'WAITING FOR THE HOST TO LAND...', w / 2, lb.y + 22, 18, AMB, 'center');
      const qb = { x: w - 70, y: 10, w: 60, h: 24, k: 'quit' }; c.strokeStyle = rgbaH(AMB, 0.5); c.strokeRect(qb.x, qb.y, qb.w, qb.h); T2(c, G.quit > 0 ? 'SURE?' : 'QUIT', qb.x + 30, qb.y + 13, 14, AMB, 'center'); G.mb.push(qb);
      scanlines(c);
    }
    function drawResults(c) {
      const w = self.w, h = self.h, R0 = G.res; R0.t += 1 / 60;
      c.fillStyle = 'rgba(6,4,4,' + Math.min(0.9, R0.t * 1.5) + ')'; c.fillRect(-self.ox, -self.oy, self.W, self.H);
      if (R0.t < 0.6) return;
      let y = h * 0.14;
      T2(c, R0.wiped ? 'ALL EMPLOYEES LOST' : 'SHIFT COMPLETE', w / 2, y, 34, R0.wiped ? '#ff5a3a' : AMB, 'center', 10, w - 24); y += 40;
      if (R0.wiped) { T2(c, "AUTOPILOT FLEW THE SHIP HOME.", w / 2, y, 15, '#ffb0a0', 'center', 0, w - 24); T2(c, "TODAY'S SCRAP IS GONE.", w / 2, y + 18, 15, '#ffb0a0', 'center', 0, w - 24); y += 42; }
      T2(c, 'COLLECTED TODAY  $' + R0.haul, w / 2, y, 20, AMB2, 'center'); y += 24; T2(c, 'SCRAP ON SHIP  $' + R0.total, w / 2, y, 20, AMB2, 'center'); y += 34;
      players.forEach(p => { const d = R0.dead.find(e => e[0] === p.pid), lost = R0.lost.includes(p.pid); T2(c, p.name + ' — ' + (lost ? 'LEFT BEHIND' : d ? 'DECEASED' : 'ALIVE'), w / 2, y, 15, lost || d ? '#ff8a7a' : '#a0ffb0', 'center', 0, w - 24); if (d && !lost) { y += 16; T2(c, d[1], w / 2, y, 12, 'rgba(255,138,122,.75)', 'center', 0, w - 24); } y += 20; });
      y += 14;
      if (G.dep) { c.fillStyle = 'rgba(255,138,61,.12)'; c.fillRect(20, y - 6, w - 40, 104); T2(c, 'GREGCORP DEPOT', w / 2, y + 10, 22, AMB, 'center', 6); T2(c, 'SOLD $' + G.dep.sold, w / 2, y + 34, 20, '#fff', 'center'); T2(c, G.dep.ok ? 'QUOTA MET!' : 'QUOTA MISSED BY $' + G.dep.short, w / 2, y + 62, 28, G.dep.ok ? '#7dff9a' : '#ff4a3a', 'center', 10, w - 50); if (G.dep.ok) T2(c, 'NEXT QUOTA $' + G.dep.next + '  ·  BONUS $' + G.dep.bonus, w / 2, y + 86, 14, AMB2, 'center', 0, w - 50); y += 116; }
      else { T2(c, 'QUOTA $' + RUN.quota + '  ·  ' + RUN.days + ' DAY' + (RUN.days === 1 ? '' : 'S') + ' LEFT', w / 2, y, 16, AMB2, 'center'); y += 30; }
      G.mb = [];
      if (R0.t > 1.6) { if (!net || net.host) { const b = { x: w / 2 - 110, y: Math.min(h - 70, y + 6), w: 220, h: 44, k: 'cont' }; box(c, b, 'CONTINUE', true, AMB); G.mb.push(b); } else T2(c, 'WAITING FOR THE HOST...', w / 2, Math.min(h - 50, y + 26), 16, AMB, 'center'); }
    }
    function drawFired(c) {
      const w = self.w, h = self.h; G.firedT = (G.firedT || 0) + 1 / 60; const t = G.firedT; G.mb = [];
      drawSpace(c, G.t, null);
      const ax = w * 0.16, ay = h * 0.45, open = Math.min(1, t / 1.2), X = -self.ox;
      c.fillStyle = '#2a2c32'; c.fillRect(X, ay - 120, ax - X, 240); c.fillStyle = '#34373e'; c.fillRect(X, ay - 120, ax - X, 10); c.fillRect(X, ay + 110, ax - X, 10);
      c.fillStyle = '#e8742a'; for (let y = ay - 100; y < ay + 100; y += 16) c.fillRect(ax - 6, y, 6, 8);
      const g = c.createLinearGradient(ax - 50, 0, ax, 0); g.addColorStop(0, 'rgba(255,90,40,.5)'); g.addColorStop(1, 'rgba(255,60,30,.15)'); c.fillStyle = '#120808'; c.fillRect(ax - 40, ay - 50, 40, 100); c.fillStyle = g; c.fillRect(ax - 40, ay - 50, 40, 100);
      c.fillStyle = '#4a4e56'; c.fillRect(ax - 40, ay - 50, 40, 50 * (1 - open)); c.fillRect(ax - 40, ay + 50 - 50 * (1 - open), 40, 50 * (1 - open));
      c.fillStyle = Math.floor(t * 4) % 2 ? '#ff2a1a' : '#5a1008'; c.beginPath(); c.arc(ax - 20, ay - 62, 6, 0, TAU); c.fill();
      for (let k = 0; k < 30; k++) { const u = ((t * 0.8 + k / 30) % 1); c.fillStyle = 'rgba(220,230,255,' + (0.5 * (1 - u)) + ')'; c.fillRect(ax + u * w * 0.8, ay + (hsh(k, 1, 7) - 0.5) * 90 * (1 + u), 2 + u * 6, 1); }
      players.forEach((p, i) => { const k = Math.max(0, t - 1 - i * 0.25); if (k <= 0) return; const x = ax + k * w * 0.18 + i * 20, y = ay + (i - 1.5) * 26 + Math.sin(k * 2 + i) * 20 - k * 10; c.save(); c.translate(x, y); c.rotate(k * (2 + i)); c.scale(3, 3); dPlayer(c, Object.assign({}, p, { dead: 0, walk: 0, inv: [null, null, null, null], f: k * 3 }), 0, 0); c.restore(); });
      if (t > 1.5) { T2(c, "YOU'RE FIRED.", w / 2, h * 0.2, 46, '#ff4a3a', 'center', 14, w - 24); T2(c, 'GREGCORP THANKS YOU FOR YOUR SERVICE.', w / 2, h * 0.2 + 38, 15, AMB2, 'center', 0, w - 24); T2(c, 'QUOTAS MET: ' + (RUN ? RUN.cycle : 0) + '   ·   BEST: ' + SV.best, w / 2, h * 0.2 + 64, 18, AMB, 'center', 0, w - 24); }
      if (t > 2.6) { if (!net || net.host) { const a = { x: w / 2 - 120, y: h * 0.72, w: 240, h: 46, k: 'again' }, b = { x: w / 2 - 120, y: h * 0.72 + 58, w: 240, h: 40, k: net ? 'lobby' : 'menu' }; box(c, a, 'NEW CONTRACT', true, AMB); box(c, b, net ? 'BACK TO LOBBY' : 'MENU', false, AMB); G.mb.push(a, b); } else { const b = { x: w / 2 - 120, y: h * 0.72, w: 240, h: 40, k: 'menu' }; box(c, b, 'LEAVE', false, AMB); G.mb.push(b); } }
      scanlines(c);
    }
    function drawTitle(c) {
      const w = self.w, h = self.h, t = G.t; G.mb = [];
      drawSpace(c, t, '#c8603a');
      /* the ship drifting */
      const sx = w * 0.36 + Math.sin(t * 0.4) * 8, sy = h * 0.5 + Math.cos(t * 0.5) * 5, sc = Math.min(w, h) / 170;
      c.save(); c.translate(sx, sy); c.rotate(-0.12); c.scale(sc, sc);
      c.fillStyle = '#3a3e46'; c.fillRect(-34, -14, 60, 28); c.fillStyle = '#4a4f58'; c.fillRect(-34, -14, 60, 6); c.fillStyle = '#e8742a'; for (let x = -32; x < 24; x += 8) c.fillRect(x, 8, 4, 3);
      c.fillStyle = '#2a2c32'; c.beginPath(); c.moveTo(26, -14); c.lineTo(40, 0); c.lineTo(26, 14); c.fill(); c.fillStyle = '#7ab8d8'; c.fillRect(28, -4, 6, 8);
      c.fillStyle = '#ff8a3a'; c.fillRect(-40, -8, 6, 5); c.fillRect(-40, 3, 6, 5); c.fillStyle = 'rgba(255,170,90,' + (0.5 + 0.4 * Math.sin(t * 20)) + ')'; c.beginPath(); c.moveTo(-40, -9); c.lineTo(-52 - Math.random() * 6, -5); c.lineTo(-40, -2); c.moveTo(-40, 2); c.lineTo(-52 - Math.random() * 6, 6); c.lineTo(-40, 9); c.fill();
      c.fillStyle = Math.floor(t * 2) % 2 ? '#ff3a1a' : '#5a1a10'; c.fillRect(-20, -16, 2, 2); c.fillRect(10, -16, 2, 2);
      c.restore();
      const ts = Math.min(w / 4.6, 92);
      T2(c, 'OVERTIME', w / 2, h * 0.17, ts, AMB, 'center', 18, w - 30);
      T2(c, 'A GREGCORP EMPLOYMENT OPPORTUNITY', w / 2, h * 0.17 + ts * 0.55, 17, AMB2, 'center', 0, w - 30);
      T2(c, 'haul scrap · meet the quota · do not die', w / 2, h * 0.17 + ts * 0.55 + 22, 15, 'rgba(255,200,150,.75)', 'center', 0, w - 30);
      const bw = Math.min(280, w - 50), bx = (w - bw) / 2, y0 = h * 0.66;
      const a = { x: bx, y: y0, w: bw, h: 50, k: 'solo' }, b = { x: bx, y: y0 + 62, w: bw, h: 46, k: 'friends' };
      box(c, a, 'CLOCK IN', true, AMB); box(c, b, 'CLOCK IN WITH CREW', false, AMB); G.mb.push(a, b);
      T2(c, SV.best ? 'BEST: ' + SV.best + ' QUOTA' + (SV.best === 1 ? '' : 'S') + ' MET' : 'EMPLOYEE OF THE MONTH: NOBODY', w / 2, y0 + 128, 15, 'rgba(255,200,150,.75)', 'center');
      T2(c, 'A GREG PAUL PRODUCTION', w / 2, h - 12, 12, 'rgba(255,170,110,.45)', 'center');
      scanlines(c);
    }
    /* ---------- input ---------- */
    function pDown(e) {
      const [x, y] = ptrPos(G.cvs, e); if (e.pointerType !== 'mouse') G.kb = false;
      if (G.scr !== 'day' || G.res || G.termOpen) {
        for (const b of G.mb) if (QG.hit(b, [x, y])) { menuDo(b.k); return; }
        if (G.termOpen && G.scr === 'day') { G.termOpen = false; } return;
      }
      if (me.dead) { const alive = players.filter(p => !p.dead); if (alive.length) { const i = alive.findIndex(p => p.pid === G.specId); G.specId = alive[(i + 1) % alive.length].pid; } return; }
      if (QG.hit(G.menuB, [x, y])) { if (G.quit > 0) { if (net) leaveMp(); else stop(); } else G.quit = 2.5; return; }
      for (let i = 0; i < 4; i++) if (QG.hit(G.slots[i], [x, y])) { if (!twoH(me) || i === me.sel) me.sel = i; else toast('DROP THE BIG ITEM FIRST'); return; }
      if (e.pointerType === 'mouse' && G.kb) { if (e.button === 2) scan(); else useHeld(); return; }
      const B = G.btn, hit = b => Math.hypot(x - b.x, y - b.y) < b.r * 1.15;
      if (hit(B.use)) { doUse(); return; } if (hit(B.item)) { useHeld(); return; } if (hit(B.drop)) { dropHeld(); return; } if (hit(B.scan)) { scan(); return; }
      const A = G.aimC; if (Math.hypot(x - A.x, y - A.y) < A.r * 1.35) { G.aim = { id: e.pointerId, on: true, f: Math.atan2(y - A.y, x - A.x) }; return; }
      if (x < self.w * 0.6 && !G.stick) G.stick = { id: e.pointerId, x0: x, y0: y, x, y };
    }
    function pMove(e) {
      const [x, y] = ptrPos(G.cvs, e);
      if (e.pointerType === 'mouse' && G.scr === 'day' && G.kb) { const [bx, by] = [x / G.s + G.px, y / G.s + G.py]; G.mouse = { x: G.camX + (bx - G.px - G.pw / 2) / T, y: G.camY + (by - G.py - G.ph / 2) / T }; }
      if (G.stick && e.pointerId === G.stick.id) { const s = G.stick; s.x = x; s.y = y; const R0 = G.stickR * 1.3, dx = x - s.x0, dy = y - s.y0, l = Math.hypot(dx, dy); if (l > R0) { s.x0 = x - dx / l * R0; s.y0 = y - dy / l * R0; } }
      if (G.aim && e.pointerId === G.aim.id) { const A = G.aimC; if (Math.hypot(x - A.x, y - A.y) > 4) G.aim.f = Math.atan2(y - A.y, x - A.x); }
    }
    function pUp(e) { if (G.stick && e.pointerId === G.stick.id) G.stick = null; if (G.aim && e.pointerId === G.aim.id) G.aim.on = false; }
    function menuDo(k) {
      sfx(800, 0.04, 0.04, 'square');
      if (k === 'solo') soloStart();
      else if (k === 'friends') { try { LOBBY.open(self); } catch (e) { console.error(e); } }
      else if (k === 'land') send({ k: 'lever' });
      else if (k === 'quit') { if (G.quit > 0) { if (net) leaveMp(); else stop(); } else G.quit = 2.5; }
      else if (k === 'cont') { if (!net || net.host) bc({ t: 'orbit' }); }
      else if (k === 'again') { if (net) { if (net.host) self.mpRematch(); } else soloStart(); }
      else if (k === 'menu') { if (net) leaveMp(); else stop(); }
      else if (k === 'lobby') self.mpToLobby();
      else if (k.startsWith('t:')) { const t = k.slice(2); if (t === 'close') G.termOpen = false; else G.term = t; }
      else if (k.startsWith('m:')) { if (!net || net.host) send({ k: 'route', m: +k.slice(2) }); else toast('THE HOST PICKS THE MOON'); }
      else if (k.startsWith('b:')) { const T0 = TOOL[k.slice(2)]; if (RUN.credits < T0.cost) { toast('NOT ENOUGH CREDITS'); return; } send({ k: 'buy', s: k.slice(2) }); toast('ORDERED ' + T0.n); }
    }
    function leaveMp() { try { if (net && net.host) NET.toLobby(); else NET.leave(); } catch (_) {} stop(); }
    /* ---------- the game object ---------- */
    self = Object.assign({
      sk, hold: true, noVeil: true, title: 'Overtime', how: 'Haul scrap from dark facilities to the ship and meet the quota.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      mp: true, mpKind: 'overtime', mpMin: 2, mpSub: 'co-op crew, up to 4 employees', mpNote: 'Everyone works the same moons and shares the quota. The host flies the ship and picks the moon.',
      layout() { lay(); }, reset() {}, enter() { lay(); },
      bind(cv) {
        G.cvs = cv; cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); } catch (_) {} pDown(e); });
        cv.addEventListener('pointermove', pMove); cv.addEventListener('pointerup', pUp); cv.addEventListener('pointercancel', pUp); cv.addEventListener('contextmenu', e => e.preventDefault());
      },
      key(e) {
        const dn = e.type === 'keydown', code = e.code;
        if (G.scr !== 'day' || G.res) { if (!dn) return false; if (code === 'Enter' || code === 'Space') { const b = G.mb.find(q => q.k === 'solo' || q.k === 'land' || q.k === 'cont' || q.k === 'again'); if (b) menuDo(b.k); return true; } return false; }
        if (G.termOpen) { if (dn && (code === 'Escape' || code === 'KeyE')) G.termOpen = false; return dn; }
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(code)) { if (dn) G.keys.add(code); else G.keys.delete(code); G.kb = true; return true; }
        if (!dn) return ['KeyE', 'KeyQ', 'KeyF', 'Space', 'KeyC', 'Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(code);
        G.kb = true; if (e.repeat) return true;
        if (code === 'KeyE') { doUse(); return true; } if (code === 'KeyQ' || code === 'KeyG') { dropHeld(); return true; }
        if (code === 'Space' || code === 'KeyF') { useHeld(); return true; } if (code === 'KeyC') { scan(); return true; }
        if (code.startsWith('Digit')) { const i = +code.slice(5) - 1; if (i >= 0 && i < 4) { if (!twoH(me) || i === me.sel) me.sel = i; else toast('DROP THE BIG ITEM FIRST'); } return true; }
        return false;
      },
      tick(dt) {
        G.t += dt; dt = Math.min(dt, 0.05);
        if (G.toast) { G.toast.t -= dt; if (G.toast.t <= 0) G.toast = null; } if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
        G.shake = Math.max(0, G.shake - dt * 2.5); G.hurt = Math.max(0, G.hurt - dt * 1.5); G.flash = Math.max(0, G.flash - dt * 1.2); G.scanT = Math.max(0, G.scanT - dt); if (G.quit > 0) G.quit -= dt;
        for (const p of players) if (p.sayT > 0) p.sayT -= dt;
        if (G.scr !== 'day' || !DAY) { netTick(dt); return; }
        if (!DAY.over) { localTick(dt); if (isHost()) hostTick(dt); else DAY.clock += dt; }
        for (const p of players) if (p !== me) follow(p, dt);
        if (!isHost()) for (const m of mons) if (m.tx != null) { const dx = m.tx - m.x, dy = m.ty - m.y; if (dx * dx + dy * dy > 9) { m.x = m.tx; m.y = m.ty; } else { const f = Math.min(1, dt * 12); m.x += dx * f; m.y += dy * f; } }
        for (const f of G.fx) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.9; f.vy *= 0.9; } }
        G.fx = G.fx.filter(f => f.t < (f.life || (f.k === 'swing' ? 0.25 : 1)));
        const V = viewP(); G.camX += (V.x - G.camX) * Math.min(1, dt * 10); G.camY += (V.y - G.camY) * Math.min(1, dt * 10);
        if (Math.hypot(V.x - G.camX, V.y - G.camY) > 6) { G.camX = V.x; G.camY = V.y; }
        netTick(dt);
        this.score = RUN ? RUN.cycle : 0;
      },
      draw() {
        const c = this.ctx; lay();
        if (G.scr === 'title') { drawTitle(c); return; }
        if (G.scr === 'orbit') { drawOrbit(c); return; }
        if (G.scr === 'fired') { drawFired(c); return; }
        if (!DAY || !MAPS) { drawSpace(c, G.t, '#c8603a'); return; }
        paintMaps(); const b = bufc(); b.imageSmoothingEnabled = false; drawWorld(b);
        c.save(); c.imageSmoothingEnabled = false; c.drawImage(G.buf, 0, 0, G.bw, G.bh, -this.ox, -this.oy, G.bw * G.s, G.bh * G.s); c.restore();
        scanlines(c); G.mb = []; drawHUD(c);
        if (G.termOpen && !G.res) { const tw = Math.min(this.w - 24, 400), th = Math.min(this.h * 0.6, 300); drawTerm(c, (this.w - tw) / 2, (this.h - th) / 2, tw, th, false); }
        if (G.res) drawResults(c);
      },
      mpHostStart(players0) {
        const n = ((net && net.n) || 0) + 1, list = players0.slice(0, 4).map((p, i) => [p.id, (String(p.name || 'EMPLOYEE').toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim().slice(0, 10)) || RANDN[i], i]);
        const run = newRun(); run.stash = list.map(() => 'flash');
        const data = { n, run, list }; beginRun(data, 'h'); net = { host: true, n, sendT: 0 }; window.__mpGame = self; return data;
      },
      mpClientStart(data, id) { if (!data || !Array.isArray(data.list)) return; beginRun(JSON.parse(JSON.stringify(data)), id); net = { host: false, n: data.n, sendT: 0 }; window.__mpGame = self; },
      mpRematch() { if (net && net.host && NET.s) { const d = this.mpHostStart(NET.s.players); if (d) NET.start(d); } },
      mpToLobby() { if (net && net.host && NET.s) { try { NET.toLobby(); } catch (_) {} } stop(); LOBBY.open(this); },
      mpMsg(from, d) {
        if (!net || !d || typeof d !== 'object' || d.n !== net.n) return;
        if (net.host) {
          if (d.k === 'p') { const p = players.find(q => q.pid === from); if (p && p !== me && !p.dead) unpk(p, d.s); }
          else if (d.k === 'a') hostAct(from, d.a);
          return;
        }
        if (d.k === 'S') clientSnap(d);
        else if (d.k === 'E') applyE(d.e);
      },
      mpLeft(id) { const p = players.find(q => q.pid === id); if (!p) return; if (net && net.host && DAY && !DAY.over && !p.dead) { items.forEach(i => { if (i.h === p.pid) bc({ t: 'dr', id: i.id, x: p.x, y: p.y, a: p.a }); }); } players = players.filter(q => q !== p); toast(p.name + ' QUIT'); },
      mpLobby() { stop(); },
      mpEnd(reason) { stop(); if (reason) toast(String(reason).toUpperCase().slice(0, 40)); },
      _dbg: { G, get RUN() { return RUN; }, get DAY() { return DAY; }, get MAPS() { return MAPS; }, get me() { return me; }, get players() { return players; }, get items() { return items; }, get mons() { return mons; }, get mines() { return mines; }, get turrets() { return turrets; }, get net() { return net; }, soloStart, hostLand, hostTakeoff, doUse, useHeld, dropHeld, useTarget, send, bc, spawnMon, genIn, genOut, scan, menuDo },
    }, MIX);
    { let sl = null; Object.defineProperty(self, '_sleep', { configurable: true, get() { return () => { freeCaches(); G.scan0 = null; if (sl) sl(); }; }, set(f) { sl = f; } }); }
    return self;
  }
  skin('overtime', { bg: ['#06070c', '#0e0a08'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#ff8a3d', dim: '#b0703a', panel: '#120c08', pfg: '#ff8a3d', dark: true, line: '#ff8a3d', lw: 0, r: 2, pal: ['#ff8a3d', '#7dff9a', '#ffd23a', '#ff4a3a'], good: '#7dff9a', bad: '#ff4a3a', font: '"VT323","Space Mono",monospace', fw: 400, fs: 1.2, mono: '"Space Mono",monospace', mw: 400, ms: 1, veil: 'rgba(6,4,4,.85)', vfg: '#ff8a3d', slide: '#06070c', sbgc: '#06070c', sfg: '#ffb070', sdim: '#b0703a', stag: '#ff8a3d', tsize: 30, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeOvertime(SKINS.overtime), 'Overtime', SKINS.overtime, 'GregCorp needs scrap. Land on abandoned moons, sneak through pitch-black facilities with a flashlight, haul loot back to the ship before midnight, and hit the quota or get fired out the airlock. Solo or co-op with your crew.', '#horror #coop #scrap #multiplayer', 26.1e9, 7.4e9, 5.2e9, 'overtime'));
