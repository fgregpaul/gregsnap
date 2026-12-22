  /* ===== Petal Isles: island farming + dating sim ===== */
  function makeIsles(sk) {
    /* ---------- basics ---------- */
    const TS = 16, MW = 100, MH = 90, SAVE_K = 'gregsnap_petalisles_v1';
    const UIF = 'Nunito, ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
    const clampN = (v, a, b) => v < a ? a : v > b ? b : v;
    const lerp = (a, b, t) => a + (b - a) * t;
    const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + (s || 0) * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const rngOf = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const pickR = (a, r) => a[Math.floor((r ? r() : Math.random()) * a.length)];
    // colours: '#rrggbb' <-> packed ABGR for ImageData, plus mixing
    const C32 = {}; const c32 = h => { let v = C32[h]; if (v !== undefined) return v; const n = parseInt(h.slice(1, 7), 16), a = h.length > 7 ? parseInt(h.slice(7, 9), 16) : 255; v = ((a << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; C32[h] = v; return v; };
    const rgbOf = h => { const n = parseInt(h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
    const hexOf = (r, g, b) => '#' + [r, g, b].map(v => clampN(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
    const mix = (a, b, t) => { const A = rgbOf(a), B = rgbOf(b); return hexOf(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); };
    const shade = (h, k) => k >= 0 ? mix(h, '#ffffff', k) : mix(h, '#2a1830', -k);
    const rgba = (h, a) => { const [r, g, b] = rgbOf(h); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; };
    const mkC = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

    /* ---------- the islands ---------- */
    // terrain: 0 sky, 1 grass, 2 path, 3 water, 4 bridge (east-west), 5 bridge (north-south), 6 broken bridge, 7 dock planks, 8 plaza stone
    const TER = new Uint8Array(MW * MH), ISL = new Int8Array(MW * MH).fill(-1);
    const ISLANDS = [
      { n: 'Farm Isle', e: [[28, 49, 16, 11], [15, 45, 7, 6], [30, 58, 10, 4], [38, 43, 6, 5]] },
      { n: 'Whisper Grove', e: [[26, 19, 16, 9], [12, 23, 6, 5], [41, 16, 7, 6], [30, 11, 8, 4]] },
      { n: 'Petal Village', e: [[72, 46, 19, 15], [85, 34, 9, 7], [64, 59, 9, 4], [84, 56, 6, 5]] },
      { n: 'Moon Isle', e: [[16, 75, 9, 6], [23, 78, 4, 3]] }
    ];
    const tI = (x, y) => y * MW + x, inM = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
    const ter = (x, y) => inM(x, y) ? TER[tI(x, y)] : 0;
    const LANDT = { 1: 1, 2: 1, 3: 1, 8: 1 };
    const isLand = (x, y) => !!LANDT[ter(x, y)];
    function islandAt(fx, fy) { for (let k = 0; k < ISLANDS.length; k++) for (const [cx, cy, rx, ry] of ISLANDS[k].e) { const d = ((fx - cx) / rx) ** 2 + ((fy - cy) / ry) ** 2; if (d > 1.19) continue; if (d < 0.8) return k; /* the wobble is at most 0.19: only the rim needs the trig */ const a = Math.atan2(fy - cy, fx - cx); const n = 0.1 * Math.sin(a * 5 + k * 1.7) + 0.06 * Math.sin(a * 9 + k) + 0.03 * Math.sin(a * 23 + k * 3); if (d < 1 + n) return k; } return -1; }
    function setT(x, y, v) { if (inM(x, y)) TER[tI(x, y)] = v; }
    function genMap(state) { TER.fill(0); ISL.fill(-1);
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const k = islandAt(x + 0.5, y + 0.5); if (k >= 0) { TER[tI(x, y)] = 1; ISL[tI(x, y)] = k; } }
      // ponds
      const pond = (cx, cy, rx, ry) => { for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 < 1 && isLand(x, y)) setT(x, y, 3); };
      pond(35, 16, 4.6, 3.2); pond(9, 47, 2.6, 2); pond(13, 76, 2.4, 1.6);
      // paths (2 wide)
      const path = (pts, v) => { for (let i = 1; i < pts.length; i++) { let [x0, y0] = pts[i - 1]; const [x1, y1] = pts[i]; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (isLand(x + dx, y + dy) && ter(x + dx, y + dy) !== 3) setT(x + dx, y + dy, v || 2); } } };
      path([[17, 43], [17, 46], [25, 46], [43, 46]]); path([[25, 38], [25, 46]]); path([[17, 43], [17, 44]]);
      path([[52, 46], [66, 46]]); path([[60, 41], [60, 46]]); path([[68, 37], [68, 41]]); path([[77, 37], [77, 41]]); path([[86, 43], [86, 46], [78, 46]]); path([[72, 51], [72, 54], [84, 54], [84, 57]]);
      path([[66, 51], [62, 51], [57, 51], [57, 55]]); path([[66, 51], [66, 58]]);
      path([[25, 27], [25, 23], [31, 19]]); path([[25, 23], [17, 23]]);
      path([[16, 66], [16, 70], [15, 72]]);
      // plaza
      for (let y = 40; y <= 52; y++) for (let x = 64; x <= 80; x++) { const d = ((x + 0.5 - 72.5) / 8.2) ** 2 + ((y + 0.5 - 46.5) / 6.2) ** 2; if (d < 1 && isLand(x, y)) setT(x, y, 8); }
      // bridges: fill the sky between islands
      const bridge = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (ter(x, y) === 0) setT(x, y, v); };
      bridge(25, 26, 26, 38, 5); bridge(43, 46, 53, 47, 4); bridge(16, 60, 17, 70, (state && state.moonBridge) ? 5 : 6);
      // the cloud dock behind Rowan's house
      for (let y = 62; y <= 70; y++) for (let x = 66; x <= 67; x++) if (ter(x, y) === 0) setT(x, y, 7);
      for (let x = 64; x <= 69; x++) if (ter(x, 70) === 0) setT(x, 70, 7);
    }
    const BRIDGE_MOON = [16, 60, 17, 70];
    const walkT = t => t === 1 || t === 2 || t === 4 || t === 5 || t === 7 || t === 8;

    /* ---------- placed things ---------- */
    // buildings: footprint (x, y, w, h), door column; the tile below the door is where you stand to use it
    const BLD = {
      cottage: { x: 13, y: 38, w: 7, h: 5, door: 4, n: 'Your Cottage', wall: '#f6e3c8', roof: '#ef8f8a', trim: '#b85a64' },
      store: { x: 57, y: 36, w: 7, h: 5, door: 3, n: "Pip's General Store", wall: '#f3e6b8', roof: '#7cc0a6', trim: '#3f8a73', sign: 'bag' },
      bakery: { x: 65, y: 32, w: 7, h: 5, door: 3, n: 'Sunrise Bakery', wall: '#fbe2cf', roof: '#f0a25e', trim: '#b8653a', sign: 'bread' },
      florist: { x: 74, y: 32, w: 7, h: 5, door: 3, n: 'Wren\'s Florist', wall: '#fde4ee', roof: '#e88fb6', trim: '#b05b85', sign: 'flower' },
      workshop: { x: 83, y: 38, w: 7, h: 5, door: 3, n: "Juni's Workshop", wall: '#dfe9f2', roof: '#6fa4d8', trim: '#3d6a9c', sign: 'gear' },
      tower: { x: 82, y: 50, w: 5, h: 7, door: 2, n: 'Starwatch Tower', wall: '#e3dcf7', roof: '#8a74c9', trim: '#5a4596', sign: 'star' },
      dockhouse: { x: 61, y: 57, w: 6, h: 4, door: 2, n: "Rowan's Boathouse", wall: '#cfe2ea', roof: '#5b7f9c', trim: '#34536b', sign: 'fish' },
      kaihome: { x: 54, y: 48, w: 6, h: 4, door: 3, n: "Kai's Cottage", wall: '#fff0c8', roof: '#e5c34f', trim: '#a7842a', sign: 'note' },
      coop: { x: 30, y: 37, w: 6, h: 4, door: 2, n: 'Chicken Coop', wall: '#f7dcc0', roof: '#c96d4f', trim: '#8e4630', sign: 'egg', built: false }
    };
    const DOORS = {}; // tile -> building id
    const OB = []; // static and resource objects
    const addOb = (k, x, y, o) => { const ob = Object.assign({ id: OB.length, k, x, y, w: 1, h: 1, solid: true }, o || {}); OB.push(ob); return ob; };
    function placeObjects() { OB.length = 0;
      const R = rngOf(4242), free = (x, y) => isLand(x, y) && ter(x, y) === 1;
      // farm isle
      addOb('well', 36, 44, { w: 2, h: 2 }); addOb('bin', 21, 42, { w: 2, h: 1 }); addOb('mailbox', 22, 44); addOb('bench', 10, 42, { w: 2, h: 1, deco: 1 });
      [[8, 42], [10, 39], [12, 51], [9, 51], [40, 40], [42, 42], [42, 50], [39, 56], [19, 56], [23, 60], [34, 61], [37, 59], [11, 46], [12, 36], [21, 37], [40, 53], [29, 61], [25, 59], [44, 47 - 4], [7, 45]].forEach(([x, y]) => free(x, y) && addOb('tree', x, y, { w: 1, h: 1, hp: 6, kind: (x * 7 + y) % 3 === 0 ? 'blossom' : 'round' }));
      // debris on the field
      for (let i = 0; i < 70; i++) { const x = 22 + Math.floor(R() * 17), y = 49 + Math.floor(R() * 9); if (!free(x, y) || OB.some(o => o.x === x && o.y === y)) continue; const r = R(); addOb(r < 0.45 ? 'weed' : r < 0.75 ? 'pebble' : 'twig', x, y, { solid: true, small: 1 }); }
      // whisper grove: a proper forest
      for (let i = 0; i < 260; i++) { const x = 8 + Math.floor(R() * 42), y = 9 + Math.floor(R() * 20); if (!free(x, y) || ISL[tI(x, y)] !== 1) continue; if (Math.abs(x - 25.5) < 3 && y > 22) continue; if (Math.hypot(x - 35, y - 16) < 7.5) continue; if (Math.abs(y - 23.5) < 2 && x > 15 && x < 27) continue; if (Math.hypot(x - 28, y - 20) < 2.5) continue; if (Math.hypot(x - 18, y - 24) < 3) continue; if (OB.some(o => Math.abs(o.x - x) < 2 && Math.abs(o.y - y) < 2)) continue; const r = R(); addOb(r < 0.72 ? 'tree' : 'rock', x, y, r < 0.72 ? { hp: 6, kind: r < 0.18 ? 'pine' : r < 0.3 ? 'blossom' : 'round' } : { hp: 4 }); }
      // village decorations
      [[63, 44], [81, 44], [63, 49], [81, 49], [53, 45], [73, 38], [70, 54], [60, 52], [86, 46], [79, 55]].forEach(([x, y]) => free(x, y) || ter(x, y) === 8 || ter(x, y) === 2 ? addOb('lamp', x, y, { deco: 1 }) : 0);
      addOb('fountain', 71, 45, { w: 3, h: 2 }); addOb('bench', 67, 49, { w: 2, h: 1, deco: 1 }); addOb('bench', 76, 49, { w: 2, h: 1, deco: 1 }); addOb('bench', 67, 43, { w: 2, h: 1, deco: 1 });
      [[56, 42], [64, 42], [66, 38], [72, 38], [81, 37], [56, 46], [80, 51], [62, 54]].forEach(([x, y]) => free(x, y) && addOb('flowerbed', x, y, { w: 2, h: 1, deco: 1 }));
      [[52, 38], [54, 56], [90, 35], [91, 47], [77, 29], [60, 31], [86, 60], [70, 59], [89, 52], [57, 60], [93, 40], [79, 60]].forEach(([x, y]) => free(x, y) && addOb('tree', x, y, { hp: 6, kind: (x + y) % 2 ? 'blossom' : 'round', village: 1 }));
      addOb('boat', 64, 70, { w: 2, h: 1, deco: 1, solid: false });
      // moon isle
      addOb('shrine', 13, 71, { w: 3, h: 2 }); addOb('bench', 20, 78, { w: 2, h: 1, deco: 1, overlook: 1 });
      [[10, 74], [11, 78], [19, 73], [22, 76], [9, 77], [24, 79], [17, 79]].forEach(([x, y]) => free(x, y) && addOb('crystal', x, y, { hp: 3 }));
      [[8, 72], [21, 72], [25, 77], [12, 80]].forEach(([x, y]) => free(x, y) && addOb('tree', x, y, { hp: 6, kind: 'moon' }));
    }
    let OBG = new Int32Array(MW * MH);
    function indexObjects(G) { OBG.fill(-1); for (const o of OB) { if (o.gone) continue; for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) if (inM(o.x + i, o.y + j)) OBG[tI(o.x + i, o.y + j)] = o.id; }
      for (const id in DOORS) delete DOORS[id];
      for (const id in BLD) { const b = BLD[id]; if (id === 'coop' && !(G && G.coop)) continue; for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) OBG[tI(b.x + i, b.y + j)] = -2; DOORS[tI(b.x + b.door, b.y + b.h)] = id; } }
    const solidAt = (x, y) => { if (!inM(x, y)) return true; if (!walkT(TER[tI(x, y)])) return true; const o = OBG[tI(x, y)]; if (o === -2) return true; if (o >= 0 && OB[o].solid) return true; return false; };

    /* ---------- palettes ---------- */
    const SEAS = [
      { n: 'Spring', g: ['#93d877', '#78c265', '#b4ec90', '#62ab57'], fl: ['#ffb6d3', '#fff5f8', '#ffe27a', '#c9a8ff'], leaf: ['#7fcc6c', '#5faf59', '#a9e78d', '#4c9550'], blos: ['#ffc4de', '#ff9ec6', '#ffe6f1', '#e27aa8'], path: ['#efdfc3', '#dcc6a2', '#c6ad88'], water: ['#7fd5e8', '#5db8d0', '#bff0f8'], plaza: ['#f1e8dc', '#e0d3c2', '#c8b8a3'] },
      { n: 'Summer', g: ['#7fcc5f', '#64b352', '#a3e27d', '#4f9c47'], fl: ['#ffd84a', '#ff9f4a', '#ffffff', '#ff7aa2'], leaf: ['#5fba50', '#479e45', '#88d66c', '#3a8a3e'], blos: ['#7fd06a', '#5fb757', '#a9e48c', '#3f9346'], path: ['#f0dfbf', '#dcc59c', '#c6ab82'], water: ['#6fd0ea', '#4cb0d2', '#b8f2fb'], plaza: ['#f3e9da', '#e2d3bf', '#cab89f'] },
      { n: 'Fall', g: ['#ccb760', '#b19b4f', '#e2d07c', '#927e40'], fl: ['#ef8b3c', '#d95a32', '#f6c450', '#b86234'], leaf: ['#f4a542', '#df6d34', '#ffcc62', '#b84f2c'], blos: ['#ec7448', '#d14d34', '#f8a85a', '#a63a2c'], path: ['#ead6b6', '#d4bc96', '#bea17c'], water: ['#78c6dc', '#55a8c4', '#b8e8f2'], plaza: ['#efe3d2', '#dccdb7', '#c4b198'] },
      { n: 'Winter', g: ['#eef3fb', '#d8e3f2', '#ffffff', '#c2d0e8'], fl: ['#bcd6f5', '#ffffff', '#d9e6ff', '#a9c4ea'], leaf: ['#3f7d63', '#2f6652', '#5a9a78', '#245446'], blos: ['#e8f0fb', '#d0def0', '#ffffff', '#b5c8e2'], path: ['#e4e6f0', '#d2d5e4', '#bcc1d6'], water: ['#cdebf6', '#a9d7ea', '#f2fbff'], plaza: ['#eef0f6', '#dcdfea', '#c8ccdb'] }
    ];
    const CLIFF = ['#c79a7c', '#ab7f66', '#8f6553', '#744f43', '#5c3d35'], ROOT = '#5a3d33', OUTL = '#4a3346', PLANK = ['#dba36a', '#bb8250', '#97633a'], ROPE = '#f3e5c6';

    /* ---------- pixel painter ---------- */
    function Paint(w, h) { const img = new ImageData(w, h), d = new Uint32Array(img.data.buffer);
      const P = { w, h, d,
        px(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h || !c) return; d[y * w + x] = c32(c); },
        get(x, y) { return (x < 0 || y < 0 || x >= w || y >= h) ? 0 : d[y * w + x]; },
        rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) P.px(x + i, y + j, c); },
        ell(cx, cy, rx, ry, c, fn) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const v = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2; if (v <= 1) P.px(x, y, fn ? fn(x, y, v) : c); } },
        line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) P.px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); },
        outline(c) { const o = d.slice(), oc = c32(c || OUTL); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (d[y * w + x]) continue; if ((x > 0 && d[y * w + x - 1]) || (x < w - 1 && d[y * w + x + 1]) || (y > 0 && d[(y - 1) * w + x]) || (y < h - 1 && d[(y + 1) * w + x])) o[y * w + x] = oc; } d.set(o); },
        canvas() { const c = mkC(w, h); c.getContext('2d').putImageData(img, 0, 0); return c; } };
      return P; }
    const SPR = new Map();
    const spr = (key, w, h, fn) => { let c = SPR.get(key); if (c) return c; const P = Paint(w, h); fn(P); c = P.canvas(); SPR.set(key, c); return c; };

    /* ---------- the ground: painted once per season at pixel level ---------- */
    const PONDS = [[35, 16, 4.6, 3.2], [9, 47, 2.6, 2], [13, 76, 2.4, 1.6]];
    let GROUND = null, GROUND_KEY = '';
    function paintGround(season, st) { const W = MW * TS, H = MH * TS, P = Paint(W, H), S = SEAS[season], d = P.d;
      const land = new Uint8Array(W * H), isl = new Int8Array(W * H).fill(-1);
      // 1. land mask at pixel resolution, snapped to tiles where the tile map says otherwise (paths, bridges keep their tile)
      for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) { const t = TER[tI(tx, ty)]; let near = false; for (let j = -1; j <= 1 && !near; j++) for (let i = -1; i <= 1; i++) if (isLand(tx + i, ty + j)) { near = true; break; } if (!near) continue;
        for (let py = 0; py < TS; py++) for (let px = 0; px < TS; px++) { const X = tx * TS + px, Y = ty * TS + py, k = islandAt((X + 0.5) / TS, (Y + 0.5) / TS); if (k >= 0 || (LANDT[t] && (px > 3 && px < 12 && py > 3 && py < 12))) { land[Y * W + X] = 1; isl[Y * W + X] = k >= 0 ? k : ISL[tI(tx, ty)]; } } }
      const G = S.g.map(c32), FL = S.fl.map(c32);
      const L = (x, y) => x >= 0 && y >= 0 && x < W && y < H && land[y * W + x];
      // 2. clean grass: two soft tones with a dithered edge, then tufts and tiny flowers
      const GL = c32(mix(S.g[0], S.g[2], 0.45)), GD = c32(mix(S.g[0], S.g[1], 0.5));
      for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { if (!land[Y * W + X]) continue; const n = Math.sin(X * 0.031 + Y * 0.017) + Math.sin(X * 0.013 - Y * 0.029) * 0.9 + Math.sin((X + Y) * 0.007) * 0.6;
        let c = G[0]; if (n > 1.25 || (n > 1.12 && ((X + Y) & 1))) c = GL; else if (n < -1.35 || (n < -1.22 && ((X + Y) & 1))) c = GD; d[Y * W + X] = c; }
      for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) { if (TER[tI(tx, ty)] !== 1) continue; const r = hash(tx, ty, 11);
        if (r < 0.42) { const bx = tx * TS + 3 + Math.floor(hash(tx, ty, 12) * 10), by = ty * TS + 5 + Math.floor(hash(tx, ty, 13) * 9), big = r < 0.14; const dk2 = season === 3 ? S.g[3] : S.g[1], lt = season === 3 ? '#ffffff' : S.g[2];
          P.px(bx, by, dk2); P.px(bx - 1, by - 1, dk2); P.px(bx + 1, by - 1, dk2); P.px(bx - 1, by - 2, lt); P.px(bx + 1, by - 2, lt); if (big) { P.px(bx + 3, by, dk2); P.px(bx + 3, by - 1, dk2); P.px(bx + 3, by - 2, lt); P.px(bx - 3, by, dk2); P.px(bx - 3, by - 1, lt); } }
        if (r > 0.88) { const fx = tx * TS + 3 + Math.floor(hash(tx, ty, 14) * 10), fy = ty * TS + 3 + Math.floor(hash(tx, ty, 15) * 10), fc = S.fl[Math.floor(hash(tx, ty, 16) * 4)]; P.px(fx, fy - 1, fc); P.px(fx - 1, fy, fc); P.px(fx + 1, fy, fc); P.px(fx, fy + 1, fc); P.px(fx, fy, season === 3 ? '#ffffff' : '#ffe27a'); P.px(fx, fy + 2, S.leaf[1]); if (r > 0.96) { P.px(fx + 5, fy + 3, S.fl[(Math.floor(r * 40)) % 4]); P.px(fx + 5, fy + 4, S.leaf[1]); } } }
      // 3. paths, plaza and water
      for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) { const t = TER[tI(tx, ty)]; if (t !== 2 && t !== 8) continue; const pal = t === 2 ? S.path : S.plaza;
        for (let py = 0; py < TS; py++) for (let px = 0; px < TS; px++) { const X = tx * TS + px, Y = ty * TS + py; if (!land[Y * W + X]) continue;
          let edge = false; const nb = [[-1, 0, px < 2], [1, 0, px > 13], [0, -1, py < 2], [0, 1, py > 13]]; for (const [i, j, c] of nb) if (c && ter(tx + i, ty + j) !== t) edge = true;
          if (edge && hash(X, Y, 21) < 0.55) continue;
          let c = pal[0]; if (t === 2) { const pb = hash(X >> 2, Y >> 2, 22); if (pb < 0.05 && ((X & 3) === 1) && ((Y & 3) === 1)) c = pal[2]; else if (pb < 0.05 && ((X & 3) === 2) && ((Y & 3) === 1)) c = pal[1]; }
          else { const gx = (X + ((Y >> 3) & 1) * 4) & 7, gy = Y & 7; c = gx === 0 || gy === 0 ? pal[1] : pal[0]; if (hash(X >> 3, Y >> 3, 24) < 0.15 && gx && gy) c = pal[2]; }
          if (edge) c = pal[1]; P.px(X, Y, c); } }
      for (const [cx, cy, rx, ry] of PONDS) { for (let Y = Math.floor((cy - ry - 1) * TS); Y < (cy + ry + 1) * TS; Y++) for (let X = Math.floor((cx - rx - 1) * TS); X < (cx + rx + 1) * TS; X++) { if (!L(X, Y)) continue; const v = ((X / TS - cx) / rx) ** 2 + ((Y / TS - cy) / ry) ** 2 + Math.sin(Math.atan2(Y / TS - cy, X / TS - cx) * 6) * 0.04; if (v > 1.08) continue;
          if (v > 0.93) { P.px(X, Y, season === 3 ? '#dfe7f3' : S.path[1]); continue; } const deep = v < 0.45; let c = deep ? S.water[1] : S.water[0]; if (v > 0.86) c = mix(S.water[0], '#ffffff', 0.2); P.px(X, Y, c); } }
      // 4. the edge of each island: bright rim on top, dark lip at the bottom, then the cliff hanging below
      const rim = c32(mix(S.g[2], '#ffffff', 0.3)), lip = c32(S.g[3]), dlip = c32(mix(S.g[3], '#3a2a2a', 0.35));
      for (let Y = 1; Y < H - 1; Y++) for (let X = 1; X < W - 1; X++) { if (!land[Y * W + X]) continue; if (!L(X, Y - 1) || !L(X, Y - 2)) d[Y * W + X] = rim; else if (!L(X - 1, Y) || !L(X + 1, Y)) d[Y * W + X] = lip; if (!L(X, Y + 1)) d[Y * W + X] = dlip; else if (!L(X, Y + 2)) d[Y * W + X] = lip; }
      const CL = CLIFF.map(c32), RT = c32(ROOT), MOSS = c32(season === 3 ? '#ffffff' : S.leaf[3]), MOSS2 = c32(season === 3 ? '#dbe6f6' : S.leaf[1]), CRY = [c32('#e0d2ff'), c32('#b29cf4'), c32('#ffffff')], HI = c32('#d8b49a'), LO = c32('#4a302a');
      const bot = new Int32Array(W).fill(-1), top0 = new Int32Array(W).fill(-1);
      for (let X = 0; X < W; X++) { for (let Y = 1; Y < H; Y++) { if (land[Y * W + X] || !land[(Y - 1) * W + X]) continue;
          let span = 0; for (let k = Y - 1; k >= 0 && land[k * W + X] && span < 400; k--) span++; const k0 = isl[(Y - 1) * W + X];
          const jag = (hash(X >> 2, k0, 31) - 0.5) * 14 + (hash(X >> 1, k0, 32) - 0.5) * 5, depth = Math.round(clampN(span * 0.55 + Math.sin(X * 0.09 + k0) * 7 + jag, 10, 160));
          // how lit this column is: near the left edge of the island = bright, right edge = shadow
          let lf = 0, rt2 = 0; for (let k = 1; k < 24; k++) { if (!land[(Y - 2) * W + X - k]) { lf = 24 - k; break; } } for (let k = 1; k < 24; k++) { if (!land[(Y - 2) * W + X + k]) { rt2 = 24 - k; break; } }
          for (let j = 0; j < depth && Y + j < H; j++) { const yy = Y + j; if (land[yy * W + X]) break; const fr = j / depth;
            const band = Math.floor((j + Math.sin(X * 0.13 + k0) * 2.5 + Math.sin(X * 0.41) * 0.8) / 8); let ci = Math.min(4, Math.floor(fr * 3.2) + (band & 1));
            if (lf > 16) ci = Math.max(0, ci - 1); if (rt2 > 14) ci = Math.min(4, ci + 1);
            let c = CL[ci]; if (j < 2) c = MOSS; else if (j < 4 && hash(X, 3, k0) < 0.6) c = MOSS2; else if (j === 4) c = CL[0];
            if (((j + Math.round(Math.sin(X * 0.13 + k0) * 2.5)) % 8) === 0 && j > 5) c = CL[Math.min(4, ci + 1)];
            if (j >= depth - 2) c = LO; d[yy * W + X] = c; }
          bot[X] = Y + depth; top0[X] = Y;
          if (hash(X, Y, 36) < 0.045 && span > 20) { const len = 5 + Math.floor(hash(X, Y, 37) * 18); for (let j = 0; j < len; j++) { const yy = Y + depth - 2 + j; if (yy < H && !land[yy * W + X]) d[yy * W + X + ((j >> 2) & 1)] = RT; } }
          if (season !== 3 && hash(X, Y, 40) < 0.1) { const len = 2 + Math.floor(hash(X, Y, 41) * 7); for (let j = 2; j < 2 + len; j++) if (Y + j < H) d[(Y + j) * W + X] = j > len - 1 ? MOSS2 : MOSS; }
          break; } }
      // rocky lumps in the cliff faces, and a few crystals
      for (let X = 2; X < W - 2; X += 3) { if (bot[X] < 0) continue; for (let k = 0; k < 3; k++) { const h1 = hash(X, k, 44); if (h1 > 0.22) continue; const cy0 = top0[X] + 7 + Math.floor(hash(X, k, 45) * Math.max(1, bot[X] - top0[X] - 12)), rx = 2 + Math.floor(hash(X, k, 46) * 3), ry = 1 + Math.floor(hash(X, k, 47) * 2);
          for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const xx = X + i, yy = cy0 + j; if (xx < 0 || xx >= W || yy >= H || yy < 0 || land[yy * W + xx] || bot[xx] < 0 || yy >= bot[xx] - 2 || yy < top0[xx] + 5) continue; if ((i / rx) ** 2 + (j / (ry + 0.5)) ** 2 > 1) continue; d[yy * W + xx] = j < 0 && i < 1 ? HI : j > 0 ? CL[4] : CL[1]; } } }
      for (let X = 2; X < W - 2; X++) { if (bot[X] < 0 || hash(X, 0, 38) > 0.008) continue; const len = bot[X] - top0[X]; if (len < 26) continue; const cy0 = top0[X] + 8 + Math.floor(hash(X, 1, 39) * (len - 18)); for (let j = 0; j < 6; j++) for (let i = -1; i <= 1; i++) if (Math.abs(i) + Math.abs(j - 2.5) < 3.2 && !land[(cy0 + j) * W + X + i]) d[(cy0 + j) * W + X + i] = CRY[i < 0 ? 0 : i > 0 ? 1 : (j < 2 ? 2 : 0)]; }
      // 5. rope bridges and docks over the clouds
      for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) { const t = TER[tI(tx, ty)]; if (t !== 4 && t !== 5 && t !== 6 && t !== 7) continue; const X0 = tx * TS, Y0 = ty * TS, broken = t === 6;
        for (let py = 0; py < TS; py++) for (let px = 0; px < TS; px++) { const X = X0 + px, Y = Y0 + py; if (land[Y * W + X]) continue; let c = 0;
          const along = t === 4 ? px : py, across = t === 4 ? py : px, first = t === 4 ? ter(tx, ty - 1) !== t : ter(tx - 1, ty) !== t, last = t === 4 ? ter(tx, ty + 1) !== t : ter(tx + 1, ty) !== t;
          const plankI = Math.floor((t === 4 ? X : Y) / 5), seam = ((t === 4 ? X : Y) % 5) === 0;
          if (t === 7) { const pi = Math.floor(Y / 5); c = (Y % 5 === 0) ? PLANK[2] : (hash(pi, tx, 51) < 0.3 ? PLANK[1] : PLANK[0]); if ((X & 15) === 0 || (X & 15) === 15) c = PLANK[2]; }
          else { if (broken && hash(plankI, ty * 7 + tx, 52) < 0.55) { c = 0; } else { c = seam ? PLANK[2] : (hash(plankI, tx + ty, 53) < 0.3 ? PLANK[1] : PLANK[0]); if (broken) c = mix(c, '#6a5a5a', 0.45); }
            if ((first && across < 2) || (last && across > 13)) c = ROPE; if ((first && across === 2) || (last && across === 13)) c = 0; }
          if (c) P.px(X, Y, c); }
        // posts
        if (t === 4 || t === 5) { const postEvery = 3, k = t === 4 ? tx : ty; if (k % postEvery === 0) { const pts = t === 4 ? [[X0, Y0 - 3], [X0, Y0 + TS + 1]] : [[X0 - 2, Y0], [X0 + TS - 1, Y0]]; for (const [ax, ay] of pts) { if (t === 4 && ((ay < Y0 && ter(tx, ty - 1) === t) || (ay > Y0 && ter(tx, ty + 1) === t))) continue; if (t === 5 && ((ax < X0 && ter(tx - 1, ty) === t) || (ax > X0 && ter(tx + 1, ty) === t))) continue; P.rect(ax, ay, 3, 5, '#7a5233'); P.px(ax + 1, ay, '#a77a50'); } } } }
      GROUND = P.canvas(); GROUND_KEY = season + ':' + (st && st.moonBridge ? 1 : 0); }

    /* ---------- the sky ---------- */
    // key colours through the day: [minute, top, bottom]
    const SKYK = [[0, '#14123a', '#2c2a63'], [300, '#1f1d4d', '#4a3e7a'], [360, '#f5b7c8', '#ffe1c2'], [450, '#9fd2f7', '#f6e6f4'], [720, '#8ccdf8', '#e8f3fb'], [1020, '#a8c4f2', '#ffe6d3'], [1110, '#f08fa8', '#ffc98f'], [1200, '#5b4a9a', '#e58fa3'], [1290, '#25204f', '#4b3a7a'], [1560, '#14123a', '#2c2a63']];
    function skyCols(min) { let a = SKYK[0], b = SKYK[SKYK.length - 1]; for (let i = 0; i < SKYK.length - 1; i++) if (min >= SKYK[i][0] && min < SKYK[i + 1][0]) { a = SKYK[i]; b = SKYK[i + 1]; break; } const t = (min - a[0]) / Math.max(1, b[0] - a[0]); return [mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
    const darkness = min => { if (min < 330) return 0.62; if (min < 420) return 0.62 * (1 - (min - 330) / 90); if (min < 1080) return 0; if (min < 1260) return 0.62 * (min - 1080) / 180; return 0.62; };
    // soft pixel clouds
    function cloudSprite(seed, w, h, tone) { return spr('cloud' + seed + tone, w, h, P => { const R = rngOf(seed * 97 + 13), blobs = []; const n = 5 + Math.floor(R() * 5); for (let i = 0; i < n; i++) blobs.push([w * 0.12 + R() * w * 0.76, h * 0.45 + R() * h * 0.3, h * (0.22 + R() * 0.22)]); blobs.push([w * 0.5, h * 0.62, h * 0.32]);
        const cols = tone === 0 ? ['#ffffff', '#f4f0fb', '#e3dcf2', '#cfc6e8'] : tone === 1 ? ['#f7f2ff', '#e9e1f8', '#d6cbef', '#c0b2e3'] : ['#fff6fb', '#fbe6f0', '#f1d3e4', '#e3bfd6'];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let best = 1e9, by = 0; for (const [cx, cy, r] of blobs) { const v = Math.hypot(x - cx, (y - cy) * 1.15) - r; if (v < best) { best = v; by = (y - (cy - r)) / (2 * r); } } if (best > 0 || y > h * 0.86) continue; let k = by < 0.35 ? 0 : by < 0.6 ? 1 : by < 0.85 ? 2 : 3; if (best > -1.5 && k < 1) k = 1; if (hash(x >> 1, y >> 1, seed) < 0.06 && k < 3) k++; P.px(x, y, cols[k]); } }); }
    const CLOUDS = []; { const R = rngOf(77); for (let i = 0; i < 26; i++) CLOUDS.push({ x: R() * 2400, y: R() * 1700, w: 70 + Math.floor(R() * 90), h: 30 + Math.floor(R() * 26), s: Math.floor(R() * 6), layer: i < 16 ? 0 : 1 }); }
    const FARISL = []; { const R = rngOf(91); for (let i = 0; i < 9; i++) FARISL.push({ x: R() * 1800, y: 80 + R() * 1300, w: 26 + Math.floor(R() * 40), s: i }); }
    function farIsland(i, w, tint) { return spr('far' + i + w + tint, w, Math.round(w * 0.9), P => { const h = Math.round(w * 0.9), top = Math.round(h * 0.3), R = rngOf(i * 31 + 5); const g = tint === 0 ? '#a9d9a7' : '#8f8ac8', c = tint === 0 ? '#c9b7c9' : '#7d6fae';
        for (let x = 0; x < w; x++) { const u = x / w, half = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)); const t0 = top - Math.round(half * top * 0.5 + Math.sin(x * 0.5 + i) * 1.2); const bot = top + Math.round(half * (h - top) * (0.75 + 0.25 * Math.sin(x * 0.3 + i))); for (let y = Math.max(0, t0); y < bot; y++) P.px(x, y, y < top + 2 ? g : mix(c, '#ffffff', 0.25 * (1 - (y - top) / (h - top)))); }
        if (R() < 0.8) { const tx = Math.round(w * (0.3 + R() * 0.4)); P.ell(tx, top - 4, 3 + R() * 2, 3, tint === 0 ? '#86c48a' : '#7a76b8'); } }); }
    const STARS = []; { const R = rngOf(5); for (let i = 0; i < 140; i++) STARS.push([R(), R() * 0.75, R(), R() < 0.12]); }

    /* ---------- world objects ---------- */
    function blobShade(P, blobs, pal, opt) { const [b0, b1, b2, b3] = pal; const w = P.w, h = P.h;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let inB = null, best = -1e9; for (const bl of blobs) { const [cx, cy, r] = bl, v = 1 - Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 1.05) / r; if (v > best) { best = v; inB = bl; } } if (best < 0) continue;
        const [cx, cy, r] = inB, lx = (x - cx) / r, ly = (y - cy) / r; let c = b0; const lit = -lx * 0.55 - ly * 0.8;
        if (lit > 0.42) c = b2; else if (lit < -0.45) c = b1; if (ly > 0.62 && best < 0.35) c = b3;
        if (hash(x >> 1, y >> 1, opt || 1) < 0.1) c = c === b2 ? b0 : c === b0 ? b2 : b0;
        if (best < 0.07 && lit < 0) c = b3; P.px(x, y, c); } }
    function treeSprite(kind, season) { return spr('tree' + kind + season, 34, 46, P => { const S = SEAS[season], trunk = kind === 'moon' ? ['#e9dcf2', '#c4b2d8', '#a08cbc'] : ['#a36b45', '#7d4e32', '#c58b5c'];
        const bare = season === 3 && kind !== 'pine';
        if (kind !== 'pine') { for (let y = 26; y < 44; y++) { const half = y > 40 ? 4 + (y - 40) : 3; for (let x = 17 - half; x <= 17 + half - 1; x++) P.px(x, y, x < 16 ? trunk[2] : x > 18 ? trunk[1] : trunk[0]); } P.px(12, 43, trunk[1]); P.px(22, 43, trunk[1]); }
        if (kind === 'pine') { P.rect(15, 34, 4, 10, trunk[0]); P.rect(17, 34, 2, 10, trunk[1]); const tiers = [[34, 14], [26, 12], [18, 10], [10, 7]]; const pal = [S.leaf[3], mix(S.leaf[3], '#000000', 0.25), mix(S.leaf[3], '#ffffff', 0.15), mix(S.leaf[3], '#000000', 0.45)]; if (season === 2) { pal[0] = '#4f8a5a'; pal[2] = '#6aa66e'; }
          for (const [by, half] of tiers) for (let y = by - 12; y < by; y++) { const k = (y - (by - 12)) / 12, hw = Math.round(half * k + 1); for (let x = 17 - hw; x < 17 + hw; x++) { let c = x < 15 ? pal[2] : x > 19 ? pal[1] : pal[0]; if (y === by - 1) c = pal[3]; if (season === 3 && (y - (by - 12)) < 4 + (x % 3)) c = (x + y) % 5 ? '#ffffff' : '#dbe6f6'; P.px(x, y, c); } } P.outline('#2d3b3a'); return; }
        if (bare) { const br = [[17, 28, 9, 12], [17, 30, 25, 14], [17, 26, 14, 8], [17, 24, 21, 6], [13, 18, 7, 13], [21, 17, 27, 10]]; br.forEach(([x0, y0, x1, y1]) => { P.line(x0, y0, x1, y1, trunk[1]); P.line(x0 + 1, y0, x1 + 1, y1, trunk[0]); }); br.forEach(([x0, y0, x1, y1]) => { P.px(x1, y1 - 1, '#ffffff'); P.px(x1 + 1, y1 - 1, '#ffffff'); P.px(x1 - 1, y1 - 1, '#e8f0fb'); }); P.outline('#3f3040'); return; }
        const pal = kind === 'blossom' ? S.blos : kind === 'moon' ? ['#c9b5f2', '#a48ad8', '#e8dcff', '#8068bd'] : S.leaf;
        const blobs = [[17, 17, 12.5], [8.5, 22, 7.5], [25.5, 22, 7.5], [11.5, 11, 7.5], [22.5, 11, 7.5], [17, 25, 8]];
        blobShade(P, blobs, pal, kind.length + season);
        if (kind === 'blossom' && season < 2) for (let i = 0; i < 18; i++) { const x = Math.floor(hash(i, 1, season) * 30) + 2, y = Math.floor(hash(i, 2, season) * 26) + 2; if (P.get(x, y)) P.px(x, y, i % 3 ? '#ffffff' : '#fff1f6'); }
        if (kind === 'moon') for (let i = 0; i < 10; i++) { const x = Math.floor(hash(i, 3, 9) * 28) + 3, y = Math.floor(hash(i, 4, 9) * 24) + 3; if (P.get(x, y)) P.px(x, y, '#ffffff'); }
        if (kind === 'round' && season === 1) for (let i = 0; i < 6; i++) { const x = Math.floor(hash(i, 5, 7) * 24) + 5, y = Math.floor(hash(i, 6, 7) * 18) + 8; if (P.get(x, y) && P.get(x + 1, y + 1)) { P.px(x, y, '#ff5a5a'); P.px(x + 1, y, '#ff5a5a'); P.px(x, y + 1, '#d9343f'); P.px(x + 1, y + 1, '#d9343f'); P.px(x, y, '#ff9a9a'); } }
        P.outline(kind === 'moon' ? '#4c3a7a' : '#2e3f33'); }); }
    const stumpSprite = () => spr('stump', 16, 12, P => { P.ell(8, 7, 6, 4, '#7d4e32'); P.ell(8, 5, 6, 3, '#d9a874'); P.ell(8, 5, 3.5, 1.6, '#b98252'); P.px(8, 5, '#a36b45'); P.outline(); });
    const rockSprite = (k, season) => spr('rock' + k + season, 18, 15, P => { const pal = k === 'pebble' ? ['#c8c2d2', '#a69fb6', '#e6e1ee', '#8a839c'] : ['#bdb6cc', '#9890ad', '#e2dcec', '#7a7392'];
        const blobs = k === 'pebble' ? [[9, 10, 4.5], [6.5, 11, 3]] : [[9, 9, 7], [5, 10.5, 4.5], [13, 10, 4.5]]; blobShade(P, blobs, pal, 3);
        if (k === 'rock' && season < 3) for (let x = 4; x < 14; x++) if (hash(x, 1, 4) < 0.6 && P.get(x, 3)) { P.px(x, 3, SEAS[season].leaf[1]); if (hash(x, 2, 4) < 0.4) P.px(x, 4, SEAS[season].leaf[0]); }
        if (season === 3) for (let x = 3; x < 16; x++) for (let y = 0; y < 15; y++) if (P.get(x, y) && !P.get(x, y - 1) && hash(x, y, 2) < 0.8) { P.px(x, y, '#ffffff'); P.px(x, y + 1, '#eaf1fb'); break; }
        P.outline(); });
    const twigSprite = () => spr('twig', 14, 9, P => { P.line(1, 6, 12, 3, '#9a6a44'); P.line(1, 7, 12, 4, '#6f4a30'); P.line(6, 5, 8, 1, '#9a6a44'); P.px(9, 1, '#7fbf5f'); P.outline(); });
    const weedSprite = season => spr('weed' + season, 14, 12, P => { const c = season === 2 ? ['#b8913e', '#8f6c2c', '#d9b25a'] : season === 3 ? ['#b9c8dc', '#93a5bf', '#ffffff'] : ['#5fae4f', '#3f8a3e', '#86d06a']; for (let i = 0; i < 6; i++) { const x = 2 + i * 2, top = 2 + (i % 3) * 2; for (let y = top; y < 11; y++) P.px(x + (y < 6 ? (i % 2 ? 1 : -1) : 0), y, y < top + 2 ? c[2] : i % 2 ? c[0] : c[1]); } P.outline('#2e3f33'); });
    const crystalSprite = () => spr('crystal', 18, 20, P => { const sh = [[5, 7, 3, 11], [9, 3, 4, 15], [13, 8, 3, 10]]; sh.forEach(([x, y, w, h], k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const tip = j < 3 && (i < (3 - j) - 1 || i > w - (3 - j)); if (tip) continue; P.px(x + i, y + j, i === 0 ? '#f3eaff' : i === w - 1 ? '#9a80e0' : '#c7b2ff'); } }); P.rect(4, 17, 11, 2, '#7a7392'); P.outline('#4c3a7a'); });
    const lampSprite = () => spr('lamp', 10, 30, P => { P.rect(4, 8, 2, 21, '#4a4660'); P.rect(2, 27, 6, 2, '#4a4660'); P.rect(1, 2, 8, 7, '#4a4660'); P.rect(2, 3, 6, 5, '#ffe9a6'); P.px(3, 4, '#ffffff'); P.rect(0, 1, 10, 1, '#4a4660'); P.rect(4, 0, 2, 1, '#4a4660'); P.outline('#2c2840'); });
    const benchSprite = () => spr('bench', 32, 18, P => { for (let i = 0; i < 3; i++) P.rect(2, 3 + i * 4, 28, 3, i % 2 ? '#c4864f' : '#d79a60'); P.rect(2, 13, 28, 1, '#8a5a36'); [3, 27].forEach(x => P.rect(x, 14, 2, 4, '#6f4a30')); P.outline(); });
    const flowerbedSprite = season => spr('fbed' + season, 32, 15, P => { const S = SEAS[season]; P.rect(1, 8, 30, 6, '#b8834f'); P.rect(1, 8, 30, 1, '#d8a06a'); P.rect(1, 13, 30, 1, '#8a5a36'); for (let i = 0; i < 9; i++) { const x = 3 + i * 3, c = season === 3 ? (i % 2 ? '#ffffff' : '#dce8f8') : S.fl[i % 4]; P.px(x, 7, S.leaf[1]); P.px(x, 6, S.leaf[0]); P.px(x - 1, 4 + (i % 2), c); P.px(x + 1, 4 + (i % 2), c); P.px(x, 3 + (i % 2), c); P.px(x, 5 + (i % 2), c); P.px(x, 4 + (i % 2), '#ffe27a'); } P.outline(); });
    const fountainSprite = season => spr('fount' + season, 48, 36, P => { P.ell(24, 26, 22, 9, '#d9d2e4'); P.ell(24, 25, 19, 7, season === 3 ? '#d6eef8' : '#7fd5e8'); P.ell(24, 24, 15, 4.5, season === 3 ? '#eaf6fb' : '#a9e8f4'); P.rect(21, 8, 6, 17, '#e6e0ef'); P.rect(21, 8, 2, 17, '#ffffff'); P.rect(25, 8, 2, 17, '#b9b1cc'); P.ell(24, 8, 7, 2.5, '#d9d2e4'); P.ell(24, 7.5, 5, 1.5, season === 3 ? '#eaf6fb' : '#9fe2f0'); P.rect(2, 26, 44, 4, '#b9b1cc'); P.rect(2, 30, 44, 2, '#9a91b0'); P.outline(); });
    const wellSprite = () => spr('well', 34, 36, P => { P.ell(17, 26, 13, 7, '#b7b0c6'); P.ell(17, 24, 10, 4.5, '#3a3a52'); for (let x = 5; x < 30; x += 5) P.rect(x, 26, 1, 6, '#958da8'); P.rect(6, 6, 2, 20, '#8a5a36'); P.rect(26, 6, 2, 20, '#8a5a36'); for (let y = 0; y < 8; y++) { P.rect(3 + y, y, 28 - y * 2, 1, y % 2 ? '#d86f6a' : '#e88a82'); } P.rect(9, 12, 16, 2, '#6f4a30'); P.rect(16, 14, 2, 5, '#b8b8c8'); P.rect(15, 18, 4, 4, '#8a6a4a'); P.outline(); });
    const binSprite = () => spr('bin', 32, 22, P => { P.rect(1, 6, 30, 15, '#c4864f'); for (let y = 8; y < 21; y += 4) P.rect(1, y, 30, 1, '#a46c3e'); P.rect(0, 2, 32, 5, '#8f5c36'); P.rect(1, 1, 30, 1, '#b07a48'); P.rect(12, 10, 8, 6, '#e8d3a8'); P.rect(14, 12, 4, 2, '#d0574e'); P.outline(); });
    const mailSprite = () => spr('mail', 14, 24, P => { P.rect(6, 10, 2, 13, '#7d4e32'); P.rect(2, 2, 10, 9, '#6fa4d8'); P.rect(2, 2, 10, 2, '#9cc6ef'); P.rect(3, 6, 8, 1, '#3d6a9c'); P.rect(11, 1, 2, 5, '#e8534e'); P.outline(); });
    const shrineSprite = () => spr('shrine', 48, 44, P => { P.ell(24, 38, 22, 5, '#b9b1cc'); P.ell(24, 37, 20, 3.6, '#d9d2e4'); [[6, 9], [36, 9]].forEach(([x]) => { P.rect(x, 10, 6, 28, '#e9e3f5'); P.rect(x, 10, 2, 28, '#ffffff'); P.rect(x + 4, 10, 2, 28, '#c4b9dc'); }); P.rect(3, 6, 42, 5, '#cfc4e8'); P.rect(3, 6, 42, 1, '#f3eeff'); P.rect(1, 3, 46, 3, '#a998d4');
        P.ell(24, 22, 9, 9, '#cdb8ff'); P.ell(27, 20, 8, 8, 0); for (let y = 12; y < 32; y++) for (let x = 14; x < 34; x++) { if (P.get(x, y) === c32('#cdb8ff') && x < 21) P.px(x, y, '#efe4ff'); } P.outline('#4c3a7a'); });
    const boatSprite = () => spr('boat', 34, 16, P => { for (let y = 4; y < 14; y++) { const half = 15 - Math.max(0, y - 9) * 2; P.rect(17 - half, y, half * 2, 1, y < 6 ? '#e8d3a8' : y < 9 ? '#5b7f9c' : '#4a6a86'); } P.rect(10, 3, 2, 3, '#7d4e32'); P.rect(22, 3, 2, 3, '#7d4e32'); P.outline(); });
    const eggSprite = big => spr('eggob' + big, 10, 10, P => { P.ell(5, 5.5, big ? 4 : 3, big ? 4.5 : 3.6, '#fff6ea'); P.px(3, 3, '#ffffff'); P.ell(6.5, 7, 1.5, 1.5, '#f0dcc4'); P.outline(); });

    /* ---------- buildings ---------- */
    function signIcon(P, kind, x, y, c) { const pix = { bag: ['..xxx..', '.x...x.', 'xxxxxxx', 'x.....x', 'x.....x', 'xxxxxxx'], bread: ['.xxxxx.', 'xx.x.xx', 'xxxxxxx', 'xxxxxxx', '.......', '.......'], flower: ['..x.x..', '.xxxxx.', '..xxx..', '...x...', '..xx...', '...x...'], gear: ['.x.x.x.', '.xxxxx.', 'xx...xx', '.xxxxx.', '.x.x.x.', '.......'], star: ['...x...', '..xxx..', 'xxxxxxx', '.xxxxx.', '.x...x.', '.......'], fish: ['.......', '.xxx..x', 'xxxxxxx', '.xxx..x', '.......', '.......'], note: ['..xxxx.', '..x..x.', '..x..x.', 'xxx.xxx', 'xxx.xxx', '.......'], egg: ['..xxx..', '.xxxxx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '.......'] }[kind]; if (!pix) return; pix.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'x') P.px(x + i, y + j, c); })); }
    const WINDOWS = {}; // building id -> list of window rects in sprite coords (for night glow)
    function bldSprite(id, season) { const b = BLD[id], w = b.w * TS, roofExtra = id === 'tower' ? 22 : 16, h = b.h * TS + roofExtra; return spr('bld' + id + season, w + 6, h, P => { const ox = 3, wallH = id === 'tower' ? 66 : id === 'dockhouse' || id === 'kaihome' || id === 'coop' ? 30 : 36, wallTop = h - wallH, wins = []; WINDOWS[id] = wins;
        const wall = b.wall, wallD = mix(b.wall, '#7a5a6a', 0.25), wallL = mix(b.wall, '#ffffff', 0.35), trim = b.trim;
        // walls with siding
        for (let y = wallTop; y < h; y++) for (let x = ox; x < ox + w; x++) { let c = wall; if ((y - wallTop) % 6 === 5) c = wallD; if (x === ox || x === ox + w - 1) c = wallD; if (y >= h - 4) c = (x + y) % 6 < 3 ? '#b4abbf' : '#a198b0'; if (y === h - 5) c = '#8f86a0'; P.px(x, y, c); }
        if (id === 'tower') { for (let y = wallTop; y < h - 4; y++) { for (let x = ox; x < ox + 6; x++) P.px(x, y, mix(wall, '#ffffff', 0.25)); for (let x = ox + w - 7; x < ox + w; x++) P.px(x, y, wallD); } }
        // door
        const dx = ox + b.door * TS + 3, dw = 10, dh = 17, dy = h - 4 - dh; for (let y = dy; y < h - 4; y++) for (let x = dx; x < dx + dw; x++) { const arch = y - dy < 3 && (x - dx < 3 - (y - dy) || dx + dw - 1 - x < 3 - (y - dy)); if (arch) continue; P.px(x, y, x === dx || x === dx + dw - 1 || y === dy ? mix(trim, '#000000', 0.25) : (x - dx) % 3 === 0 ? '#9a6a44' : '#b88050'); } P.px(dx + 7, dy + 9, '#ffd25a'); P.rect(dx - 2, h - 4, dw + 4, 2, '#c9c0d6');
        // windows
        const winY = wallTop + 8, cols = []; for (let i = 0; i < b.w; i++) if (Math.abs(i - b.door) >= 1 && i > 0 && i < b.w - 1 || (b.w <= 5 && i !== b.door)) cols.push(i);
        (id === 'tower' ? [[ox + w / 2 - 5, wallTop + 10], [ox + w / 2 - 5, wallTop + 30]] : cols.filter((c, k) => b.w > 5 ? c !== b.door - 1 || true : true).filter(c => Math.abs(c - b.door) >= 1).map(c => [ox + c * TS + 3, winY])).forEach(([wx, wy]) => { wx = Math.round(wx); for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { let c = (x === 0 || x === 9 || y === 0 || y === 9) ? trim : (x === 5 || y === 5) ? mix(trim, '#ffffff', 0.4) : '#bfe6f5'; if (x > 0 && x < 9 && y > 0 && y < 9 && x + y < 6) c = c === '#bfe6f5' ? '#e9f8fd' : c; P.px(wx + x, wy + y, c); } wins.push([wx + 1, wy + 1, 8, 8]);
          if (id !== 'tower') { P.rect(wx - 1, wy + 10, 12, 3, '#b8834f'); for (let i = 0; i < 5; i++) { const fc = season === 3 ? '#ffffff' : SEAS[season].fl[(i + wx) % 4]; P.px(wx + i * 2, wy + 9, fc); P.px(wx + i * 2 + 1, wy + 9, SEAS[Math.min(season, 2)].leaf[0]); } } });
        // awning + sign for shops
        if (b.sign && id !== 'coop') { const ax = dx - 6, aw = dw + 12; for (let y = 0; y < 5; y++) for (let x = 0; x < aw; x++) P.px(ax + x, dy - 6 + y, ((x >> 2) & 1) ? '#ffffff' : trim); for (let x = 0; x < aw; x += 4) { P.px(ax + x + 1, dy - 1, ((x >> 2) & 1) ? '#ffffff' : trim); P.px(ax + x + 2, dy - 1, ((x >> 2) & 1) ? '#ffffff' : trim); }
          const sx = dx + dw + 4; if (sx + 11 < ox + w) { P.rect(sx, dy - 4, 11, 10, '#f6ead2'); P.rect(sx, dy - 4, 11, 1, trim); P.rect(sx, dy + 5, 11, 1, trim); signIcon(P, b.sign, sx + 2, dy - 2, trim); } }
        // roof
        const rt = id === 'tower' ? 0 : 2, rH = wallTop - rt + 2, roof = b.roof, rD = mix(roof, '#3a2340', 0.3), rL = mix(roof, '#ffffff', 0.3);
        if (id === 'tower') { for (let y = 0; y < wallTop + 2; y++) { const k = y / (wallTop + 2), half = Math.round((w / 2 + 2) * Math.sqrt(Math.max(0, 1 - (1 - k) ** 2))); for (let x = -half; x < half; x++) { const X = ox + w / 2 + x; let c = roof; if (x < -half * 0.4) c = rL; if (x > half * 0.45) c = rD; if ((y % 6) === 5) c = rD; P.px(X, y + 2, c); } } P.rect(ox + w / 2 + 3, 0, 12, 4, '#6a6a86'); P.rect(ox + w / 2 + 13, 0, 3, 3, '#bfe6f5'); }
        else { for (let y = rt; y < wallTop + 2; y++) { const k = (y - rt) / rH, inset = Math.round((1 - k) * 9), row = Math.floor((y - rt) / 5); for (let x = ox - 3 + inset; x < ox + w + 3 - inset; x++) { let c = roof; const sx = (x + (row % 2) * 3) % 6; if ((y - rt) % 5 === 4) c = rD; else if (sx === 0) c = mix(roof, '#3a2340', 0.15); if (x < ox + 2 + inset) c = rL; if (y === wallTop + 1) c = rD; if (y === rt) c = rD; P.px(x, y, c); } }
          if (season === 3) for (let x = ox - 3 + 9; x < ox + w + 3 - 9; x++) { const d2 = 3 + Math.floor(hash(x, 1, id.length) * 3); for (let y = rt; y < rt + d2; y++) P.px(x, y, y === rt + d2 - 1 ? '#dbe6f6' : '#ffffff'); } else for (let x = ox; x < ox + w; x++) if (hash(x, 3, id.length) < 0.08) P.px(x, rt + 5 + Math.floor(hash(x, 4, 2) * (rH - 10)), mix(roof, '#7fcc6c', 0.5));
          if (id === 'cottage' || id === 'bakery') { const cx = ox + w - 18; P.rect(cx, rt - 6, 7, 12, '#b4abbf'); P.rect(cx, rt - 6, 7, 2, '#8f86a0'); P.rect(cx + 5, rt - 4, 2, 10, '#9a91b0'); }
          if (id === 'cottage' || id === 'florist' || id === 'kaihome') { const ax = ox + Math.round(w / 2) - 5, ay = rt + Math.round(rH * 0.38); P.ell(ax + 5, ay + 5, 5, 5, trim); P.ell(ax + 5, ay + 5, 3.6, 3.6, '#bfe6f5'); P.px(ax + 3, ay + 3, '#ffffff'); wins.push([ax + 2, ay + 2, 7, 7]); }
          if (id === 'workshop') { const gx = ox + w / 2, gy = rt + rH * 0.45; for (let a = 0; a < 8; a++) { const ang = a / 8 * Math.PI * 2; P.rect(Math.round(gx + Math.cos(ang) * 7) - 1, Math.round(gy + Math.sin(ang) * 7) - 1, 3, 3, '#e8d26a'); } P.ell(gx, gy, 6, 6, '#e8d26a'); P.ell(gx, gy, 2.5, 2.5, roof); } }
        if (id === 'dockhouse') { for (let x = ox + 4; x < ox + w - 4; x += 3) for (let y = wallTop + 20; y < wallTop + 26; y += 3) P.px(x + ((y >> 1) & 1), y, '#e8d3a8'); }
        P.outline(OUTL); }); }

    /* ---------- tilled soil ---------- */
    function soilSprite(mask, wet, season) { return spr('soil' + mask + wet + (season === 3 ? 'w' : ''), 16, 16, P => { const base = wet ? '#7a4d38' : '#b67d57', dk = wet ? '#5e3828' : '#966043', lt = wet ? '#91604a' : '#cf9670';
        const open = [!(mask & 1), !(mask & 2), !(mask & 4), !(mask & 8)]; // n e s w
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const cut = (open[0] && y < 1) || (open[2] && y > 14) || (open[3] && x < 1) || (open[1] && x > 14) || (open[0] && open[3] && x + y < 3) || (open[0] && open[1] && (15 - x) + y < 3) || (open[2] && open[3] && x + (15 - y) < 3) || (open[2] && open[1] && (15 - x) + (15 - y) < 3); if (cut) continue;
          let c = base; if (y % 4 === 3) c = dk; else if (y % 4 === 0) c = lt; if (hash(x, y, 61) < 0.06) c = dk; if ((open[2] && y > 12) || (open[1] && x > 13)) c = dk; P.px(x, y, c); }
        if (wet) for (let i = 0; i < 3; i++) P.px(3 + i * 5, 2 + i * 4, '#a9786a'); if (season === 3 && !wet) for (let i = 0; i < 6; i++) P.px(Math.floor(hash(i, mask, 3) * 15), Math.floor(hash(i, mask, 4) * 15), '#ffffff'); }); }

    /* ---------- crops in the ground ---------- */
    function cropSprite(id, stage, season) { return spr('crop' + id + stage, 16, 30, P => { const C = CROPS[id], L = C.leaf, Ld = mix(L, '#1f3a2a', 0.35), Ll = mix(L, '#ffffff', 0.3), B = 27; // ground line
        const leaf = (x, y, dx, dy, len) => { for (let i = 0; i < len; i++) { P.px(x + Math.round(dx * i), y + Math.round(dy * i), i < len / 2 ? L : Ll); P.px(x + Math.round(dx * i) + (dx > 0 ? 0 : 1), y + Math.round(dy * i) + 1, Ld); } };
        if (stage === 0) { [[5, B], [8, B - 1], [11, B]].forEach(([x, y]) => { P.px(x, y, '#6a4a32'); P.px(x + 1, y, '#8a6a48'); }); P.px(8, B - 2, Ll); return; }
        if (stage === 1) { P.rect(8, B - 4, 1, 4, L); leaf(7, B - 4, -1, -0.5, 3); leaf(9, B - 4, 1, -0.5, 3); P.outline('#2e3f33'); return; }
        if (stage === 2) { P.rect(8, B - 7, 1, 7, L); leaf(7, B - 6, -1, -0.6, 4); leaf(9, B - 6, 1, -0.6, 4); leaf(7, B - 3, -1, -0.3, 3); leaf(9, B - 3, 1, -0.3, 3); P.outline('#2e3f33'); return; }
        const ripe = stage >= 4;
        if (C.sh === 'root') { for (let k = -2; k <= 2; k++) leaf(8 + (k > 0 ? 1 : 0), B - 3, k * 0.5, -1, 9 - Math.abs(k) * 2); if (ripe) { const w = id === 'yam' ? 4 : 5; P.ell(8.5, B - 1, w, 3.5, C.c); P.ell(7.5, B - 2, 2, 1.2, mix(C.c, '#ffffff', 0.5)); if (id === 'turnip') for (let x = 4; x < 13; x++) P.px(x, B - 4, C.c2); } }
        else if (C.sh === 'bush') { P.ell(8.5, B - 5, 7, 5.5, L, (x, y) => (x - 8) + (y - (B - 5)) < -3 ? Ll : (x - 8) + (y - (B - 5)) > 3 ? Ld : L); if (ripe) [[4, B - 6], [11, B - 7], [7, B - 3], [12, B - 3], [8, B - 9]].forEach(([x, y]) => { P.rect(x, y, 2, 2, C.c); P.px(x, y, mix(C.c, '#ffffff', 0.5)); P.px(x + 1, y + 2, '#3a7a3a'); }); }
        else if (C.sh === 'vine') { P.rect(7, B - 22, 2, 22, '#b88a5a'); P.rect(8, B - 22, 1, 22, '#8f6040'); for (let y = B - 20; y < B; y += 4) { leaf(6, y, -1, 0.4, 4); leaf(10, y + 2, 1, 0.4, 4); } if (ripe) [[3, B - 15], [11, B - 11], [4, B - 7], [11, B - 19]].forEach(([x, y]) => { if (id === 'snowpea') { P.rect(x, y, 2, 5, C.c); P.px(x, y + 1, C.c2); } else { P.ell(x + 1, y + 1, 2.2, 2.2, C.c); P.px(x, y, mix(C.c, '#ffffff', 0.5)); } }); }
        else if (C.sh === 'flower') { P.rect(8, B - 13, 1, 13, L); leaf(7, B - 5, -1, -0.4, 4); leaf(9, B - 8, 1, -0.4, 4); if (!ripe) { P.ell(8.5, B - 15, 2, 3, mix(C.c2, L, 0.5)); } else if (id === 'tulip') { P.ell(8.5, B - 16, 3.6, 3.4, C.c); P.rect(6, B - 20, 1, 3, C.c); P.rect(8, B - 21, 1, 3, C.c); P.rect(11, B - 20, 1, 3, C.c); P.px(7, B - 17, C.c2); }
          else { for (let a = 0; a < 6; a++) { const ang = a / 6 * Math.PI * 2; P.ell(8.5 + Math.cos(ang) * 3, B - 16 + Math.sin(ang) * 3, 1.8, 1.8, C.c); } P.ell(8.5, B - 16, 1.5, 1.5, C.c2); } }
        else if (C.sh === 'tall') { P.rect(8, B - 24, 1, 24, L); for (let y = B - 20; y < B; y += 5) { leaf(7, y, -1, -0.5, 4); leaf(9, y + 2, 1, -0.5, 4); } if (ripe) { for (let a = 0; a < 10; a++) { const ang = a / 10 * Math.PI * 2; P.ell(8.5 + Math.cos(ang) * 4.5, B - 25 + Math.sin(ang) * 4.5, 2, 2, C.c); } P.ell(8.5, B - 25, 3.4, 3.4, C.c2); P.px(7, B - 26, mix(C.c2, '#ffffff', 0.3)); } else P.ell(8.5, B - 25, 2.5, 2.5, Ld); }
        else if (C.sh === 'gourd') { leaf(3, B - 2, 0.5, -1, 6); leaf(13, B - 2, -0.5, -1, 6); leaf(8, B - 3, 0, -1, 7); P.ell(4, B - 6, 3, 2.5, L); P.ell(13, B - 7, 3, 2.5, Ld); if (ripe) { P.ell(8.5, B - 3.5, 6, 4.5, C.c, (x, y) => id === 'melon' ? ((x & 3) === 0 ? C.c2 : C.c) : ((x + 1) % 4 === 0 ? C.c2 : (x < 6 ? mix(C.c, '#ffffff', 0.25) : C.c))); P.rect(8, B - 9, 2, 2, '#6a8a3a'); } }
        P.outline(C.glow ? '#3a3a6a' : '#2e3f33'); }); }

    /* ---------- item icons ---------- */
    function itemIcon(id) { return spr('icon' + id, 16, 16, P => { const I = IT[id] || SPECIAL_BUY[id] || {}, c = I.c || '#ffffff';
        const fish = (c1, c2) => { P.ell(8, 8, 6, 3.5, c1); P.px(13, 8, c1); for (let y = 4; y <= 12; y++) { const d = Math.abs(y - 8); if (d < 4) P.px(14 + (d > 1 ? 1 : 0), y, c2); } P.rect(4, 6, 1, 4, c2); P.rect(6, 5, 3, 1, c2); P.px(4, 7, '#2a2030'); P.px(4, 6, '#ffffff'); P.ell(8, 9.5, 4, 1, mix(c1, '#ffffff', 0.45)); };
        const tool = id => { const wood = '#b88050', wd = '#8a5a36', mt = '#d4d8e4', md = '#9aa0b4';
          if (id === 'hoe') { P.line(3, 14, 11, 4, wood); P.line(4, 14, 12, 4, wd); P.rect(9, 1, 5, 3, mt); P.rect(9, 3, 5, 1, md); }
          if (id === 'can') { P.rect(3, 6, 8, 7, '#6fb2e8'); P.rect(3, 6, 8, 2, '#a6d4f6'); P.rect(3, 12, 8, 1, '#3d7ab8'); P.line(11, 9, 14, 5, '#6fb2e8'); P.px(14, 4, '#3d7ab8'); P.rect(5, 3, 4, 1, '#3d7ab8'); P.px(4, 4, '#3d7ab8'); P.px(9, 4, '#3d7ab8'); }
          if (id === 'axe') { P.line(4, 14, 11, 3, wood); P.line(5, 14, 12, 3, wd); P.ell(11, 4, 3.4, 3, mt); P.rect(13, 2, 1, 5, md); }
          if (id === 'pick') { P.line(4, 14, 10, 4, wood); P.line(5, 14, 11, 4, wd); for (let i = 0; i < 12; i++) P.px(3 + i, 4 - Math.round(Math.sin(i / 11 * Math.PI) * 2.5), i < 6 ? mt : md); }
          if (id === 'scythe') { P.line(4, 15, 9, 2, wood); P.line(5, 15, 10, 2, wd); for (let i = 0; i < 9; i++) P.px(9 - i, 2 + Math.round(Math.sin(i / 8 * Math.PI) * 2.5), mt); P.px(1, 3, md); }
          if (id === 'rod') { P.line(2, 15, 13, 1, wood); P.line(3, 15, 14, 1, wd); P.rect(4, 11, 3, 3, '#5a5a6a'); P.line(14, 2, 14, 10, '#e8e8f0'); P.px(14, 11, '#ff5a5a'); } };
        if (I.t === 'tool') tool(id);
        else if (I.t === 'seed') { const C = CROPS[I.crop]; P.rect(3, 2, 10, 13, '#f3e3c3'); P.rect(3, 2, 10, 2, '#d8bf94'); P.rect(4, 5, 8, 7, mix(C.c, '#ffffff', 0.55)); P.ell(8, 8.5, 2.6, 2.6, C.c); P.px(7, 6, C.leaf); P.px(8, 5, C.leaf); P.rect(4, 13, 8, 1, '#c9a874'); }
        else if (I.t === 'crop') { const C = CROPS[I.crop]; if (C.sh === 'root') { P.ell(8, 10, id === 'yam' ? 4 : 5, id === 'yam' ? 4.5 : 4.5, C.c); if (id === 'turnip') for (let x = 3; x < 13; x++) for (let y = 6; y < 8; y++) if (P.get(x, y)) P.px(x, y, C.c2); P.ell(6, 9, 1.5, 1.5, mix(C.c, '#ffffff', 0.5)); P.line(8, 5, 6, 1, C.leaf); P.line(8, 5, 10, 1, C.leaf); P.line(8, 5, 8, 1, mix(C.leaf, '#000', 0.2)); }
          else if (id === 'strawberry') { P.ell(8, 9, 5, 5, C.c); for (let y = 12; y < 15; y++) P.rect(8 - (14 - y), y, (14 - y) * 2 + 1, 1, C.c); [[6, 8], [10, 9], [8, 11], [7, 12]].forEach(([x, y]) => P.px(x, y, C.c2)); P.rect(5, 4, 7, 2, C.leaf); P.px(8, 3, C.leaf); P.px(6, 7, '#ffffff'); }
          else if (C.sh === 'flower') { P.line(8, 15, 8, 8, C.leaf); P.px(9, 12, C.leaf); P.px(10, 11, C.leaf); if (id === 'tulip') { P.ell(8, 6, 4, 4, C.c); P.rect(4, 2, 1, 3, C.c); P.rect(8, 1, 1, 3, C.c); P.rect(11, 2, 1, 3, C.c); P.px(6, 5, C.c2); } else { for (let a = 0; a < 6; a++) { const g = a / 6 * Math.PI * 2; P.ell(8 + Math.cos(g) * 3.5, 6 + Math.sin(g) * 3.5, 2, 2, C.c); } P.ell(8, 6, 1.6, 1.6, C.c2); } }
          else if (C.sh === 'tall') { for (let a = 0; a < 10; a++) { const g = a / 10 * Math.PI * 2; P.ell(8 + Math.cos(g) * 5, 8 + Math.sin(g) * 5, 2, 2, C.c); } P.ell(8, 8, 3.5, 3.5, C.c2); P.px(7, 7, '#a8784a'); }
          else if (C.sh === 'gourd') { P.ell(8, 9, 6.5, 5.5, C.c, (x, y) => id === 'melon' ? ((x & 3) === 0 ? C.c2 : C.c) : ((x + 1) % 4 === 0 ? C.c2 : x < 6 ? mix(C.c, '#ffffff', 0.25) : C.c)); P.rect(7, 2, 2, 3, '#6a8a3a'); }
          else if (C.sh === 'vine') { if (id === 'snowpea') { for (let i = 0; i < 9; i++) P.ell(4 + i, 11 - i * 0.6, 2.3, 1.8, C.c); [[6, 9], [9, 7], [11, 6]].forEach(([x, y]) => P.px(x, y, C.c2)); P.line(13, 4, 14, 2, C.leaf); } else { P.ell(8, 9, 5.5, 5, C.c); P.ell(6, 7, 1.6, 1.4, C.c2); P.rect(6, 3, 5, 2, C.leaf); P.px(8, 2, C.leaf); } }
          else if (C.sh === 'bush') { [[6, 9], [10, 8], [8, 12], [11, 12], [5, 13]].forEach(([x, y]) => { P.ell(x, y, 2.4, 2.4, C.c); P.px(x - 1, y - 1, mix(C.c, '#ffffff', 0.5)); }); P.rect(6, 3, 5, 2, C.leaf); } }
        else if (I.sh === 'flower') { P.line(8, 15, 8, 8, '#5faf59'); P.px(9, 12, '#5faf59'); P.px(10, 11, '#5faf59'); for (let a = 0; a < 5; a++) { const g = a / 5 * Math.PI * 2 - Math.PI / 2; P.ell(8 + Math.cos(g) * 3.3, 6 + Math.sin(g) * 3.3, 2, 2, c); } P.ell(8, 6, 1.5, 1.5, id === 'daffodil' ? '#ff9a2a' : '#ffffff'); if (I.glow) { P.px(2, 3, '#ffffff'); P.px(13, 2, '#ffffff'); } }
        else if (I.sh === 'leek') { P.rect(7, 6, 3, 9, c); P.rect(7, 13, 3, 2, '#d8d0c0'); P.line(7, 6, 4, 1, '#5faf59'); P.line(9, 6, 9, 0, '#4f9a4a'); P.line(9, 6, 12, 1, '#5faf59'); }
        else if (I.sh === 'berries') { [[5, 9], [9, 8], [7, 12], [11, 11], [6, 5]].forEach(([x, y]) => { P.ell(x, y, 2.3, 2.3, c); P.px(x - 1, y - 1, mix(c, '#ffffff', 0.5)); }); P.line(9, 2, 7, 5, '#5faf59'); P.rect(10, 2, 3, 2, '#5faf59'); }
        else if (I.sh === 'mushroom') { P.ell(8, 7, 6, 4, c); P.rect(6, 9, 4, 5, '#f4e8d8'); [[5, 5], [9, 4], [11, 7]].forEach(([x, y]) => P.rect(x, y, 2, 1, '#ffffff')); }
        else if (I.sh === 'log') { P.rect(2, 6, 12, 6, '#a96f45'); P.rect(2, 6, 12, 1, '#c88a5a'); P.rect(2, 11, 12, 1, '#7d4e32'); P.ell(13, 9, 2.5, 3.2, '#e2b07a'); P.px(13, 9, '#b8824e'); }
        else if (I.sh === 'stone') { P.ell(8, 9, 6, 4.5, '#b4adc4'); P.ell(6, 7.5, 3, 2, '#d8d2e4'); P.px(10, 11, '#8a839c'); }
        else if (I.sh === 'fiber') { for (let i = 0; i < 6; i++) P.line(4 + i, 14, 3 + i * 2, 2 + (i % 2) * 2, i % 2 ? '#5faf59' : '#86d06a'); P.rect(4, 9, 8, 2, '#c9a874'); }
        else if (I.sh === 'ore') { P.ell(8, 9, 6, 4.5, '#8a839c'); [[5, 8], [9, 7], [10, 10], [6, 11]].forEach(([x, y]) => P.rect(x, y, 2, 2, '#f08a4a')); }
        else if (I.sh === 'gem') { for (let y = 2; y < 15; y++) { const hw = y < 6 ? (y - 1) : Math.round((15 - y) * 0.6); for (let x = 8 - hw; x <= 8 + hw; x++) P.px(x, y, x < 8 ? mix(c, '#ffffff', 0.45) : x > 9 ? mix(c, '#3a2a6a', 0.3) : c); } P.px(6, 5, '#ffffff'); }
        else if (I.t === 'fish') fish(I.c, I.c2);
        else if (I.sh === 'egg') { P.ell(8, 9, I.big ? 5 : 4, I.big ? 6 : 5, '#fff6ea'); P.ell(10, 11, 1.5, 1.5, '#f0dcc4'); P.px(6, 6, '#ffffff'); }
        else if (I.sh === 'bread') { P.ell(8, 9, 6.5, 4.5, '#e2a560'); P.ell(8, 8, 6, 3.5, '#f0b878'); [[5, 7], [8, 6], [11, 7]].forEach(([x, y]) => P.line(x, y, x + 1, y + 2, '#c8843e')); }
        else if (I.sh === 'tart') { P.ell(8, 10, 6.5, 3.5, '#e2a560'); P.ell(8, 9, 5.5, 2.5, '#ff5a7a'); [[5, 8], [8, 8], [11, 9], [7, 10]].forEach(([x, y]) => P.px(x, y, '#ffd0dc')); P.px(9, 6, '#ffffff'); P.px(10, 5, '#ff5a7a'); }
        else if (I.sh === 'cup') { P.rect(4, 6, 7, 8, '#f6efe6'); P.rect(4, 6, 7, 2, '#6a4030'); P.rect(11, 8, 2, 4, '#f6efe6'); P.px(12, 9, 0); P.line(6, 4, 7, 2, '#d8d0e4'); P.line(8, 4, 9, 2, '#d8d0e4'); }
        else if (I.sh === 'bowl') { P.ell(8, 9, 6.5, 3, '#f78a2a'); for (let y = 9; y < 14; y++) { const hw = Math.round(7 - (y - 9) * 0.9); P.rect(8 - hw, y, hw * 2 + 1, 1, '#f3ead8'); } P.px(6, 8, '#ffd0a0'); }
        else if (I.sh === 'cookie') { for (let a = 0; a < 5; a++) { const g = a / 5 * Math.PI * 2 - Math.PI / 2; P.line(8, 8, Math.round(8 + Math.cos(g) * 6), Math.round(8 + Math.sin(g) * 6), '#e8b46a'); } P.ell(8, 8, 3.5, 3.5, '#e8b46a'); P.px(8, 7, '#ffffff'); P.px(6, 9, '#8a5a3a'); }
        else if (I.sh === 'bouquet') { P.line(8, 15, 6, 9, '#5faf59'); P.line(8, 15, 10, 9, '#5faf59'); [[5, 6, '#ff7aa8'], [11, 6, '#ffe27a'], [8, 4, '#ffb6d3'], [6, 9, '#c9a8ff'], [10, 9, '#ffffff']].forEach(([x, y, cc]) => { P.ell(x, y, 2.2, 2.2, cc); P.px(x, y, '#fff6a0'); }); P.rect(6, 11, 5, 2, '#ff5a7a'); }
        else if (I.sh === 'pendant') { for (let a = 0; a < 16; a++) { const g = Math.PI * 0.15 + a / 15 * Math.PI * 0.7; P.px(Math.round(8 + Math.cos(g + Math.PI) * 6), Math.round(5 + Math.sin(g + Math.PI) * -4) - 2, '#e8d070'); } P.ell(8, 10, 4, 4, '#cdb8ff'); P.ell(9.5, 9, 3, 3, 0); P.px(6, 8, '#ffffff'); }
        else if (I.sh === 'sprinkler') { P.rect(5, 9, 6, 5, '#9aa0b4'); P.rect(7, 4, 2, 5, '#c8ccd8'); P.rect(4, 3, 8, 2, '#6fb2e8'); P.px(3, 2, '#bff0f8'); P.px(12, 2, '#bff0f8'); P.px(8, 1, '#bff0f8'); }
        else if (id === 'chicken') { P.ell(8, 10, 5, 4, '#ffffff'); P.ell(11, 6, 3, 3, '#ffffff'); P.px(13, 6, '#ffb030'); P.px(12, 5, '#2a2030'); P.rect(10, 2, 2, 2, '#ff4a4a'); P.rect(6, 14, 1, 2, '#ffb030'); P.rect(9, 14, 1, 2, '#ffb030'); }
        else if (id === 'coop') { P.rect(2, 7, 12, 7, '#f7dcc0'); for (let y = 2; y < 8; y++) P.rect(8 - (y + 1), y, (y + 1) * 2, 1, '#c96d4f'); P.rect(6, 10, 4, 4, '#8a5a36'); }
        else if (id === 'bridge') { P.rect(1, 7, 14, 3, '#dba36a'); for (let x = 1; x < 15; x += 3) P.rect(x, 7, 1, 3, '#97633a'); P.line(1, 5, 14, 5, '#f3e5c6'); P.line(1, 11, 14, 11, '#f3e5c6'); P.ell(12, 3, 2, 2, '#cdb8ff'); }
        P.outline(); }); }

    /* ---------- people: little overworld sprites ---------- */
    function charSprite(look, dir, frame) { const key = 'ch' + JSON.stringify(look) + dir + frame; return spr(key, 16, 26, P => {
        const S = look.skin, Sd = mix(S, '#b0607a', 0.28), H = look.hair, Hd = mix(H, '#2a1830', 0.35), Hl = mix(H, '#ffffff', 0.3), T = look.top, Td = mix(T, '#2a1830', 0.3), T2 = look.top2, legC = '#4a4466', shoe = '#3a2e3e';
        const bob = frame ? 1 : 0, y0 = 3 + (frame ? 0 : 0), st = look.style; const side = dir === 's', back = dir === 'u';
        // long hair falls behind the body
        if ((st === 'long' || st === 'braid') && !side) P.rect(3, 9, 10, back ? 10 : 8, Hd);
        if (st === 'long' && side) P.rect(3, 9, 5, 9, Hd);
        if (st === 'locs') { for (let x = 4; x < 12; x += 2) P.rect(x, 9, 1, back ? 9 : 6, Hd); }
        // legs and feet
        const lf = frame === 1 ? -1 : frame === 2 ? 1 : 0;
        if (!side) { P.rect(5, 20, 2, 3 + (lf < 0 ? -1 : 0), legC); P.rect(9, 20, 2, 3 + (lf > 0 ? -1 : 0), legC); P.rect(5, 23 + (lf < 0 ? -1 : 0), 2, 1, shoe); P.rect(9, 23 + (lf > 0 ? -1 : 0), 2, 1, shoe); }
        else { P.rect(6 + lf, 20, 2, 3, legC); P.rect(8 - lf, 20, 2, 3, mix(legC, '#000', 0.2)); P.rect(6 + lf, 23, 3, 1, shoe); P.rect(8 - lf, 23, 3, 1, shoe); }
        // body
        const by = 13; if (!side) { P.rect(4, by, 8, 7, T); P.rect(4, by, 8, 1, mix(T, '#ffffff', 0.25)); P.rect(10, by + 1, 2, 6, Td); if (!back) { P.rect(7, by, 2, 2, T2); if (look.acc === 'goggles' || look.top === '#5b80bd') { P.rect(5, by, 1, 4, mix(T, '#000', 0.25)); P.rect(10, by, 1, 4, mix(T, '#000', 0.25)); } if (look.acc === 'daisy') P.rect(5, by + 3, 6, 4, mix(T, '#ffffff', 0.15)); } P.rect(4, 19, 8, 1, Td);
          const as = frame === 1 ? 1 : frame === 2 ? -1 : 0; P.rect(3, by + 1 + as, 1, 5, T); P.rect(12, by + 1 - as, 1, 5, Td); P.px(3, by + 6 + as, S); P.px(12, by + 6 - as, S); }
        else { P.rect(5, by, 6, 7, T); P.rect(5, by, 6, 1, mix(T, '#ffffff', 0.25)); P.rect(9, by + 1, 2, 6, Td); const as = frame === 1 ? 1 : frame === 2 ? -1 : 0; P.rect(7 + as, by + 1, 2, 5, Td); P.px(7 + as, by + 6, S); }
        // head
        const hx = side ? 4 : 3, hw = side ? 9 : 10; for (let y = 2; y < 13; y++) for (let x = hx; x < hx + hw; x++) { const corner = (y === 2 || y === 12) && (x === hx || x === hx + hw - 1); if (corner) continue; P.px(x, y, x >= hx + hw - 2 && !back ? Sd : S); }
        // face
        if (!back) { if (!side) { P.rect(5, 7, 1, 2, '#2a2030'); P.rect(10, 7, 1, 2, '#2a2030'); P.px(5, 8, look.eye); P.px(10, 8, look.eye); P.px(4, 9, '#f6a6b6'); P.px(11, 9, '#f6a6b6'); P.px(7, 10, '#c0606e'); P.px(8, 10, '#c0606e'); }
          else { P.rect(10, 7, 1, 2, '#2a2030'); P.px(10, 8, look.eye); P.px(11, 9, '#f6a6b6'); P.px(11, 10, '#c0606e'); P.px(12, 8, Sd); } }
        // hair on top
        const capTo = back ? 12 : 5; for (let y = 1; y <= capTo; y++) for (let x = hx - 1; x <= hx + hw; x++) { if (y === 1 && (x < hx + 1 || x > hx + hw - 2)) continue; if (y >= 4 && !back) { const fringe = side ? x < hx + 4 || (x < hx + 7 && y < 5) : (y === 5 ? (x + (st === 'curly' ? 1 : 0)) % 3 === 0 || x <= hx || x >= hx + hw - 1 : true); if (!fringe) continue; } P.px(x, y, y < 3 ? Hl : x > hx + hw - 3 ? Hd : H); }
        if (!back && !side) { P.rect(hx - 1, 4, 1, st === 'short' ? 4 : 7, H); P.rect(hx + hw, 4, 1, st === 'short' ? 4 : 7, Hd); }
        if (side && !back) P.rect(hx - 1, 3, 3, 7, H);
        if (st === 'curly') { [[2, 3], [13, 3], [3, 1], [12, 1], [7, 0], [2, 7], [13, 7]].forEach(([x, y]) => { if (!(side && x > 10)) P.px(x, y, H); }); }
        if (st === 'bun') { P.ell(8, 1, 3, 2, Hl); }
        if (st === 'braid' && !back && !side) { for (let y = 8; y < 17; y++) P.px(12 + (y % 2), y, y % 2 ? H : Hd); }
        if (st === 'pony' && (back || side)) { P.rect(back ? 7 : 3, 4, 2, 9, H); }
        if (st === 'locs') { P.ell(8, 1, 3.5, 2, H); }
        // accessories
        const A = look.acc; if (A === 'beanie') { for (let y = 0; y < 5; y++) for (let x = hx - 1; x <= hx + hw; x++) if (!(y === 0 && (x < hx + 2 || x > hx + hw - 3))) P.px(x, y, y === 4 ? '#5a7aa8' : (x & 1) ? '#3d5a80' : '#46668e'); }
        if (A === 'goggles') { P.rect(hx - 1, 3, hw + 2, 1, '#5a4a40'); if (!back) { P.rect(hx + 1, 2, 3, 2, '#d8a648'); P.rect(hx + hw - 4, 2, 3, 2, '#d8a648'); P.px(hx + 2, 2, '#9fe2f0'); P.px(hx + hw - 3, 2, '#9fe2f0'); } }
        if (A === 'bandana') { P.rect(hx - 1, 2, hw + 2, 2, '#ffd23f'); P.px(hx + 2, 2, '#ff8a2a'); P.px(hx + 6, 3, '#ff8a2a'); }
        if (A === 'daisy' && !back) { const fx = side ? hx + 1 : hx + hw - 1; P.px(fx, 2, '#ffffff'); P.px(fx - 1, 3, '#ffffff'); P.px(fx + 1, 3, '#ffffff'); P.px(fx, 4, '#ffffff'); P.px(fx, 3, '#ffd23f'); }
        if (A === 'glasses' && !back && !side) { P.px(4, 7, '#3a2a4a'); P.px(6, 7, '#3a2a4a'); P.px(9, 7, '#3a2a4a'); P.px(11, 7, '#3a2a4a'); P.px(7, 7, '#3a2a4a'); P.px(8, 7, '#3a2a4a'); }
        if (A === 'flour' && !back && !side) P.px(10, 10, '#ffffff');
        P.outline(OUTL); }); }
    const PLAYER_LOOKS = { hair: ['#6a4232', '#2e2a3a', '#e8c06a', '#d8603a', '#8a6ad8', '#f0a0c0'], top: ['#e8534e', '#4f8ad8', '#5fb85a', '#f0a03c', '#9a6ad8', '#2f4b6c'], style: ['short', 'long', 'curly', 'pony', 'bun', 'braid'] };

    /* ---------- portraits: dating-sim busts with expressions ---------- */
    function portrait(id, expr) { const L = NPCS[id].look; return spr('por' + id + expr, 64, 64, P => {
        const S = L.skin, Sd = mix(S, '#c06a7a', 0.26), Sl = mix(S, '#ffffff', 0.3), H = L.hair, Hd = mix(H, '#2a1830', 0.38), Hl = mix(H, '#ffffff', 0.32), Hh = mix(H, '#ffffff', 0.6), T = L.top, Td = mix(T, '#2a1830', 0.3), Tl = mix(T, '#ffffff', 0.25), T2 = L.top2, st = L.style, E = L.eye;
        const hwAt = y => { const pts = [[13, 0], [14, 7], [16, 11], [19, 13.5], [24, 15], [30, 15.5], [36, 15], [40, 13.6], [43, 11.6], [45, 9], [46.5, 6], [47.5, 2.5]]; if (y < 13 || y > 47.5) return 0; for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); } return 0; };
        const face = (x, y) => Math.abs(x + 0.5 - 32) < hwAt(y + 0.5); const crown = y => Math.sqrt(Math.max(0, 18.8 * 18.8 - (y - 25) ** 2));
        // back hair
        if (st === 'long') { for (let y = 6; y < 64; y++) { const hw = y < 25 ? crown(y) + 1 : 19.8 + (y - 25) * 0.1 + Math.sin(y * 0.4) * 0.6; for (let x = Math.round(32 - hw); x < 32 + hw; x++) { const edge = Math.abs(x + 0.5 - 32) > hw - 2.5; let c = x < 26 ? H : Hd; if ((x + Math.floor(y / 5)) % 7 === 0) c = x < 26 ? Hl : H; if (edge) c = Hd; P.px(x, y, c); } } }
        if (st === 'curly' || st === 'locs') { const blobs = st === 'curly' ? [[32, 22, 18], [17, 27, 8], [47, 27, 8], [19, 37, 7], [45, 37, 7], [24, 12, 7.5], [40, 12, 7.5], [32, 9, 6]] : [[32, 22, 17.5], [18, 33, 6], [46, 33, 6], [32, 7, 6]]; for (const [cx, cy, r] of blobs) P.ell(cx, cy, r, r, H, (x, y) => (x - cx) + (y - cy) < -r * 0.4 ? Hl : (x - cx) + (y - cy) > r * 0.4 ? Hd : H); if (st === 'locs') for (let x = 14; x < 51; x += 3) if (x < 22 || x > 42) for (let y = 24; y < 54; y++) P.px(x, y, (y >> 1) & 1 ? H : Hd); }
        if (st === 'short' || st === 'bun' || st === 'braid') P.ell(32, 25, 19.5, 18.6, H, (x, y) => x < 26 ? Hl : x > 40 ? Hd : H);
        if (st === 'bun') P.ell(32, 6.5, 7.5, 6, H, (x, y) => x < 30 && y < 6 ? Hl : x > 35 ? Hd : H);
        // shoulders and clothes
        for (let y = 49; y < 64; y++) { const hw = 11 + Math.min(16, (y - 49) * 1.9); for (let x = Math.round(32 - hw); x < 32 + hw; x++) { let c = x < 32 - hw + 5 ? Tl : x > 32 + hw - 6 ? Td : T; if (y === 49 || y === 50) c = Td; P.px(x, y, c); } }
        // neck and collar
        for (let y = 42; y < 56; y++) for (let x = 27; x < 38; x++) { const v = y > 49 && Math.abs(x + 0.5 - 32) > (56 - y) * 0.9; if (v) continue; P.px(x, y, y < 47 ? Sd : x > 34 ? Sd : S); }
        const collar = (c) => { for (let y = 49; y < 60; y++) { const a = 32 - (60 - y) * 0.75, b = 32 + (60 - y) * 0.75; for (let x = Math.round(a) - 3; x < a; x++) P.px(x, y, c); for (let x = Math.round(b); x < b + 3; x++) P.px(x, y, mix(c, '#2a1830', 0.15)); } };
        if (L.acc === 'daisy') { collar(T2); for (let y = 52; y < 64; y++) { P.px(22 + Math.round((y - 52) * 0.2), y, Td); P.px(42 - Math.round((y - 52) * 0.2), y, Td); } P.rect(26, 58, 12, 6, Tl); P.rect(26, 58, 12, 1, Td); }
        else if (L.acc === 'flour') { collar(T); for (let x = 25; x < 40; x++) for (let y = 47; y < 52; y++) if (Math.abs(x - 32) < 8 - (y - 47)) P.px(x, y, T2); P.ell(32, 53, 3, 2.5, T2); P.px(31, 52, mix(T2, '#ffffff', 0.4)); }
        else if (L.acc === 'goggles') { for (let y = 49; y < 64; y++) for (let x = 25; x < 39; x++) if (y > 55 || x < 27 || x > 36) P.px(x, y, y > 55 ? T : T2); P.rect(24, 49, 3, 15, Td); P.rect(37, 49, 3, 15, Td); P.rect(25, 57, 1, 1, '#ffd23f'); P.rect(38, 57, 1, 1, '#ffd23f'); collar(T2); }
        else if (L.acc === 'beanie') { for (let y = 45; y < 56; y++) for (let x = 24; x < 41; x++) { if (Math.abs(x + 0.5 - 32) < 8.5 - Math.max(0, y - 52) * 0.5 && (x < 28 || x > 36 || y < 49)) P.px(x, y, (x + y) % 3 === 0 ? mix(T2, '#000', 0.12) : T2); } }
        else if (L.acc === 'glasses') { collar(T2); for (let y = 54; y < 64; y += 4) P.px(32, y, '#ffd23f'); for (let y = 51; y < 64; y++) { P.px(25, y, Td); P.px(39, y, Td); } }
        else if (L.acc === 'bandana') { collar(T2); for (let i = 0; i < 18; i++) { P.px(18 + i, 50 + i * 0.75, '#7a4a2a'); P.px(19 + i, 50 + i * 0.75, '#9a6a3a'); } }
        else collar(T2);
        // head
        for (let y = 12; y < 49; y++) for (let x = 14; x < 51; x++) { if (!face(x, y)) continue; let c = S; if (x > 41) c = Sd; else if (x < 23 && y > 32 && y < 42) c = Sl; if (y > 45) c = Sd; P.px(x, y, c); }
        [[16, 31], [47, 31]].forEach(([ex, ey], k) => { for (let y = 0; y < 7; y++) for (let x = 0; x < 3; x++) if ((x - 1) ** 2 / 2.2 + (y - 3) ** 2 / 12 <= 1) P.px(ex + x - 1, ey + y, k ? Sd : S); });
        // blush
        const blush = expr === 'b' ? 0.65 : expr === 'h' ? 0.35 : 0.18; [[23, 40], [41, 40]].forEach(([bx, by]) => { for (let y = -1; y <= 1; y++) for (let x = -3; x <= 3; x++) if (x * x / 9 + y * y / 2 <= 1) { const i = (by + y) * 64 + bx + x, cur = P.d[i]; if (!cur) continue; const r = cur & 255, g = (cur >> 8) & 255, b2 = (cur >> 16) & 255; P.px(bx + x, by + y, hexOf(lerp(r, 255, blush * 0.55), lerp(g, 150, blush * 0.6), lerp(b2, 170, blush * 0.5))); } if (expr === 'b') { P.px(bx - 2, by, '#f07a96'); P.px(bx, by, '#f07a96'); P.px(bx + 2, by, '#f07a96'); } });
        // eyes
        const eye = (cx, mirror) => { const lid = '#2a1a2a', Ed = mix(E, '#1a1030', 0.45), El = mix(E, '#ffffff', 0.4);
          if (expr === 'h') { for (let i = -4; i <= 4; i++) { const y = 33 - Math.round(Math.sqrt(Math.max(0, 16 - i * i)) * 0.6); P.px(cx + i, y, lid); P.px(cx + i, y + 1, lid); } return; }
          const top = expr === 's' ? 31 : 30, ry = expr === 'o' ? 4.4 : 3.8;
          for (let y = top; y <= 37; y++) for (let x = cx - 4; x <= cx + 4; x++) { const v = ((x - cx) / 4.2) ** 2 + ((y - 33.6) / ry) ** 2; if (v > 1) continue; P.px(x, y, '#ffffff'); }
          for (let y = top; y <= 37; y++) for (let x = cx - 3; x <= cx + 3; x++) { const v = ((x + 0.5 - cx - 0.5) / 3.2) ** 2 + ((y - 33.8) / 3.6) ** 2; if (v > 1) continue; let c = y < 32 ? Ed : y > 35 ? El : E; if (Math.abs(x - cx) <= (expr === 'o' ? 0 : 1) && y >= 32 && y <= 35) c = mix(Ed, '#000000', 0.35); P.px(x, y, c); }
          P.px(cx - 2, 32, '#ffffff'); P.px(cx - 1, 32, '#ffffff'); P.px(cx - 2, 33, '#ffffff'); P.px(cx + 2, 35, '#ffffff');
          for (let x = cx - 5; x <= cx + 4; x++) { const y = top - (Math.abs(x - cx) < 3 ? 1 : 0); P.px(x, y, lid); P.px(x, y + 1, Math.abs(x - cx) < 4 ? lid : 0); } P.px(mirror ? cx + 5 : cx - 5, top - 1, lid); P.px(mirror ? cx + 6 : cx - 6, top - 2, lid);
          for (let x = cx - 2; x <= cx + 2; x++) P.px(x, 38, mix(S, '#8a4a5a', 0.45)); if (expr === 's') for (let x = cx - 3; x <= cx + 3; x++) P.px(x, top, lid); };
        eye(25, 0); eye(39, 1);
        // brows
        const browY = expr === 'o' ? 24 : 26, Bc = mix(H, '#2a1830', 0.5); for (let i = 0; i < 7; i++) { const sadK = expr === 's' ? (i - 3) * 0.4 : 0; P.px(21 + i, browY + Math.round(-Math.sin(i / 6 * Math.PI) * 1 - sadK), Bc); P.px(37 + i, browY + Math.round(-Math.sin(i / 6 * Math.PI) * 1 + sadK), Bc); }
        // nose and mouth
        P.px(32, 39, Sd); P.px(33, 40, Sd);
        const M = '#b0505e', Mi = '#7a2a3a';
        if (expr === 'h') { for (let x = 28; x <= 36; x++) P.px(x, 42, M); for (let x = 29; x <= 35; x++) P.px(x, 43, Mi); for (let x = 30; x <= 34; x++) P.px(x, 44, x > 30 && x < 34 ? '#ff8a9a' : Mi); for (let x = 31; x <= 33; x++) P.px(x, 45, M); }
        else if (expr === 'b') { P.px(29, 43, M); P.px(30, 44, M); P.px(31, 44, M); P.px(32, 44, M); P.px(33, 44, M); P.px(34, 43, M); }
        else if (expr === 's') { P.px(29, 45, M); P.px(30, 44, M); P.px(31, 44, M); P.px(32, 44, M); P.px(33, 44, M); P.px(34, 45, M); }
        else if (expr === 'o') { P.ell(32, 44, 2, 2.2, Mi); P.px(31, 43, M); }
        else { for (let x = 30; x <= 34; x++) P.px(x, 44, M); P.px(29, 43, M); }
        if (L.acc === 'goggles') [[22, 39], [26, 41], [38, 41], [42, 39], [24, 38], [40, 38]].forEach(([x, y]) => P.px(x, y, mix(S, '#a0603a', 0.4)));
        // front hair: bangs and side locks
        const bang = x => { const k = (x - 14) / 36; const base = st === 'curly' ? 24 : st === 'bun' ? 23 : 24.5; return base + Math.round(Math.abs(Math.sin(k * Math.PI * (st === 'short' ? 4.5 : 3.5))) * (st === 'curly' ? 4 : 5)) - (x > 26 && x < 38 && st === 'long' ? 1 : 0); };
        for (let x = 13; x < 52; x++) { const by = bang(x); for (let y = 5; y < by; y++) { const inHead = Math.abs(x + 0.5 - 32) < (y < 25 ? crown(y) + 0.6 : hwAt(y) + 2); if (!inHead) continue; let c = H; if (x < 24) c = Hl; if (x > 41) c = Hd; if ((x + Math.floor(y / 4)) % 6 === 0 && y > 12) c = x < 24 ? H : Hd; if (y > by - 3) c = Hd; const ring = Math.abs(y - (15 + Math.abs(x - 32) * 0.18)) < 1 && (x % 5) !== 0 && x > 20 && x < 44; if (ring) c = Hh; P.px(x, y, c); } }
        const lock = (x0, len, dir) => { for (let y = 20; y < 20 + len; y++) { const w = Math.max(1, 4 - Math.floor((y - 20) / (len / 3))); for (let i = 0; i < w; i++) P.px(x0 + (dir > 0 ? i : -i), y, i === 0 ? Hd : H); } };
        const lockLen = st === 'long' ? 26 : st === 'braid' ? 18 : st === 'short' ? 12 : st === 'curly' ? 16 : st === 'bun' ? 14 : 10; lock(16, lockLen, 1); lock(48, lockLen, -1);
        if (st === 'braid') { for (let i = 0; i < 9; i++) { const by = 38 + i * 3, bx = 46 + Math.round(Math.sin(i * 0.5) * 1.5); P.ell(bx, by, 3.2 - i * 0.12, 2, i % 2 ? H : Hl); } P.px(46, 64 - 1, '#ff9ab0'); }
        if (st === 'curly') [[15, 24], [49, 24], [14, 30], [50, 30]].forEach(([x, y]) => P.ell(x, y, 3, 3, Hd));
        // accessories on top
        if (L.acc === 'daisy') { const fx = 44, fy = 18; for (let a = 0; a < 6; a++) { const g = a / 6 * Math.PI * 2; P.ell(fx + Math.cos(g) * 3, fy + Math.sin(g) * 3, 1.7, 1.7, '#ffffff'); } P.ell(fx, fy, 1.6, 1.6, '#ffd23f'); }
        if (L.acc === 'goggles') { for (let x = 13; x < 52; x++) { P.px(x, 17, '#5a4a40'); P.px(x, 18, '#4a3a33'); } [[25, 16], [39, 16]].forEach(([gx, gy]) => { P.ell(gx, gy, 5, 4.5, '#d8a648'); P.ell(gx, gy, 3.5, 3, '#8fd8f0'); P.px(gx - 2, gy - 2, '#ffffff'); P.px(gx - 1, gy - 2, '#ffffff'); }); }
        if (L.acc === 'beanie') { for (let y = 5; y < 22; y++) for (let x = 12; x < 53; x++) { const hw = y < 12 ? 20 * Math.sqrt(Math.max(0, 1 - ((12 - y) / 7.5) ** 2)) : 20.5; if (Math.abs(x + 0.5 - 32) > hw) continue; let c = (x & 1) ? '#3d5a80' : '#46668e'; if (y >= 17) c = (x % 3) ? '#5a7aa8' : '#4f6f9c'; if (x > 44 && y < 17) c = '#34506f'; P.px(x, y, c); } }
        if (L.acc === 'glasses') { [[25, 33.5], [39, 33.5]].forEach(([gx, gy]) => { for (let a = 0; a < 40; a++) { const g = a / 40 * Math.PI * 2; P.px(Math.round(gx + Math.cos(g) * 5.6), Math.round(gy + Math.sin(g) * 5), '#3a2a4a'); } }); P.rect(31, 32, 3, 1, '#3a2a4a'); if (id === 'marisol') [[16, 38], [48, 38]].forEach(([x, y]) => { P.px(x, y, '#ffd23f'); P.px(x - 1, y + 1, '#ffd23f'); P.px(x + 1, y + 1, '#ffd23f'); P.px(x, y + 2, '#ffd23f'); P.px(x, y + 1, '#fff6a0'); }); }
        if (L.acc === 'bandana') { for (let x = 13; x < 52; x++) for (let y = 13; y < 18; y++) { if (Math.abs(x + 0.5 - 32) > hwAt(Math.max(13, y)) + 3 && y > 14) continue; P.px(x, y + Math.round(Math.abs(x - 32) * 0.05), ((x + y) % 6 === 0) ? '#ff8a2a' : '#ffd23f'); } P.ell(50, 18, 3, 2, '#ffd23f'); P.rect(51, 19, 2, 5, '#f0b82a'); P.px(16, 40, '#ffd23f'); }
        if (L.acc === 'flour') { P.px(41, 41, '#ffffff'); P.px(42, 41, '#ffffff'); P.px(42, 42, '#f4ece0'); P.px(22, 18, '#ffffff'); }
        if (id === 'pip') { for (let x = 22; x <= 42; x += 2) P.px(x, 50 + Math.round(Math.sin((x - 22) / 20 * Math.PI) * 3), '#ffffff'); }
        P.outline('#3a2436'); }); }

    /* ---------- painted backdrops for heart events and festivals (dating-sim "CGs") ---------- */
    const BGW = 120, BGH = 210;
    function backdrop(kind, tint) { return spr('bg' + kind + (tint || ''), BGW, BGH, P => { const W = BGW, H = BGH, R = rngOf(kind.length * 977 + 3);
        const grad = (stops) => { for (let y = 0; y < H; y++) { const t = y / (H - 1); let a = stops[0], b = stops[stops.length - 1]; for (let i = 0; i < stops.length - 1; i++) if (t >= stops[i][0] && t <= stops[i + 1][0]) { a = stops[i]; b = stops[i + 1]; break; } const k = (t - a[0]) / Math.max(0.0001, b[0] - a[0]); const c = mix(a[1], b[1], k); for (let x = 0; x < W; x++) { const dith = ((x + y) & 1) && hash(x, y, 3) < 0.25; P.px(x, y, dith ? mix(c, b[1], 0.15) : c); } } };
        const stars = (n, maxY) => { for (let i = 0; i < n; i++) { const x = Math.floor(R() * W), y = Math.floor(R() * maxY), b = R(); P.px(x, y, b < 0.2 ? '#ffffff' : b < 0.6 ? '#d8d0ff' : '#9a90d0'); if (b < 0.06) { P.px(x - 1, y, '#9a90d0'); P.px(x + 1, y, '#9a90d0'); P.px(x, y - 1, '#9a90d0'); P.px(x, y + 1, '#9a90d0'); } } };
        const cloudSea = (y0, cTop, cMid, cBot) => { for (let x = 0; x < W; x++) { const top = y0 + Math.round(Math.sin(x * 0.11) * 3 + Math.sin(x * 0.29 + 1) * 2 + Math.sin(x * 0.05) * 4); for (let y = top; y < H; y++) { const d = y - top; P.px(x, y, d < 2 ? cTop : d < 9 + Math.sin(x * 0.3) * 3 ? cMid : cBot); } } for (let i = 0; i < 9; i++) { const cx = R() * W, cy = y0 + 10 + R() * (H - y0 - 10), rx = 10 + R() * 18; P.ell(cx, cy, rx, rx * 0.45, cMid); P.ell(cx - 2, cy - 2, rx * 0.8, rx * 0.3, cTop); } };
        const isle = (cx, cy, w, g, c) => { for (let x = -w; x <= w; x++) { const u = x / w, t = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * w * 0.9); for (let y = 0; y < t; y++) P.px(cx + x, cy + y, y < 2 ? g : mix(c, '#000000', y / t * 0.3)); } P.ell(cx - w * 0.3, cy - 3, w * 0.25, 3, g); };
        const moon = (cx, cy, r) => { P.ell(cx, cy, r + 3, r + 3, '#5a5a9a'); P.ell(cx, cy, r, r, '#fff6dc'); P.ell(cx + r * 0.3, cy - r * 0.2, r * 0.3, r * 0.25, '#efe3c0'); P.ell(cx - r * 0.35, cy + r * 0.3, r * 0.2, r * 0.18, '#efe3c0'); };
        if (kind === 'night' || kind === 'comet' || kind === 'starfall' || kind === 'lantern') { grad([[0, '#0f0e2e'], [0.5, '#2a2560'], [0.75, '#4a3a7a'], [1, '#6a4f8a']]); stars(150, H * 0.7); if (kind !== 'lantern') moon(W * 0.75, H * 0.15, 11);
          if (kind === 'comet') { for (let i = 0; i < 70; i++) { const t = i / 70, x = Math.round(14 + t * 70), y = Math.round(30 + t * 40), w = Math.round(1 + t * 4); for (let j = -w; j <= w; j++) P.px(x - j, y + j, t > 0.9 ? '#ffffff' : mix('#5a8af0', '#e8f4ff', t)); } P.ell(86, 71, 3, 3, '#ffffff'); }
          if (kind === 'starfall') for (let k = 0; k < 6; k++) { const x0 = 10 + R() * 90, y0 = 8 + R() * 70; for (let i = 0; i < 16; i++) P.px(x0 + i, y0 + i * 0.6, i > 12 ? '#ffffff' : mix('#6a7ad8', '#ffffff', i / 16)); }
          cloudSea(Math.round(H * 0.72), '#c8c0f0', '#8a80c8', '#5a5098'); isle(28, Math.round(H * 0.68), 14, '#5a8a7a', '#4a3a6a'); isle(98, Math.round(H * 0.64), 9, '#5a8a7a', '#4a3a6a');
          if (kind === 'lantern') { for (let i = 0; i < 26; i++) { const x = Math.round(R() * W), y = Math.round(R() * H * 0.68), s = R() < 0.3 ? 2 : 1; P.ell(x, y, s + 2.5, s + 2.5, '#6a4a5a'); P.rect(x - s, y - s - 1, s * 2 + 1, s * 2 + 3, '#ffb84a'); P.px(x, y, '#fff2b8'); } for (let x = 0; x < W; x++) for (let y = H - 30; y < H; y++) if (y > H - 30 + Math.round(Math.sin(x * 0.05) * 2) + (x > 70 ? 6 : 0)) P.px(x, y, '#2a2040'); } }
        else if (kind === 'dawn' || kind === 'sunset' || kind === 'fair') { grad(kind === 'dawn' ? [[0, '#6a6ab8'], [0.35, '#e89ab8'], [0.6, '#ffcf9a'], [1, '#ffe8c8']] : [[0, '#4a3a8a'], [0.35, '#c86a9a'], [0.6, '#ff9a6a'], [1, '#ffd08a']]); P.ell(W * 0.5, H * 0.6, 14, 14, '#fff3c8'); P.ell(W * 0.5, H * 0.6, 11, 11, '#ffffff');
          cloudSea(Math.round(H * 0.6), '#ffe0f0', kind === 'dawn' ? '#f2b8d0' : '#e89ab0', kind === 'dawn' ? '#c88ab8' : '#a0608a'); isle(20, Math.round(H * 0.56), 11, '#7aa86a', '#7a5a6a'); isle(100, Math.round(H * 0.5), 8, '#7aa86a', '#7a5a6a');
          if (kind === 'dawn') { for (let x = 0; x < W; x++) { P.px(x, H - 46 + Math.round(Math.sin(x / W * Math.PI) * 6), '#f3e5c6'); for (let y = H - 30; y < H - 24; y++) P.px(x, y + Math.round(Math.sin(x / W * Math.PI) * 4), (x % 6) ? '#8a5a3a' : '#5a3a2a'); } }
          if (kind === 'fair') { for (let x = 0; x < W; x++) { const y = 26 + Math.round(Math.sin(x / W * Math.PI * 2) * 6); P.px(x, y, '#3a2a3a'); if (x % 8 === 0) P.ell(x, y + 2, 1.5, 1.5, ['#ffe27a', '#ff9a6a', '#ffffff'][x % 3]); } for (let k = 0; k < 3; k++) { const sx = 6 + k * 40; P.rect(sx, H - 60, 32, 30, '#f6e6d0'); for (let x = 0; x < 32; x++) for (let y = 0; y < 8; y++) P.px(sx + x, H - 66 + y, ((x >> 2) & 1) ? '#ffffff' : ['#e8534e', '#5fb85a', '#6fa4d8'][k]); } } }
        else if (kind === 'meadow' || kind === 'petals') { grad(kind === 'meadow' ? [[0, '#9fd6f8'], [0.5, '#e8f4fb'], [1, '#ffffff']] : [[0, '#a0a0e0'], [0.45, '#f0b0cf'], [1, '#ffe0c8']]); for (let i = 0; i < 4; i++) { const cx = R() * W, cy = 20 + R() * 50; P.ell(cx, cy, 14, 5, '#ffffff'); P.ell(cx + 6, cy - 3, 8, 4, '#ffffff'); }
          for (let x = 0; x < W; x++) { const top = Math.round(H * 0.55 + Math.sin(x * 0.06) * 6 + Math.sin(x * 0.17) * 2); for (let y = top; y < H; y++) P.px(x, y, y - top < 2 ? '#b4ec90' : (hash(x >> 1, y >> 1, 4) < 0.15 ? '#78c265' : '#93d877')); }
          for (let i = 0; i < 160; i++) { const x = Math.floor(R() * W), y = Math.floor(H * 0.6 + R() * H * 0.4), c = ['#ffb6d3', '#ffffff', '#ffe27a', '#c9a8ff', '#ff7aa8'][i % 5]; P.px(x, y, c); P.px(x + 1, y, c); P.px(x, y - 1, '#5faf59'); }
          if (kind === 'petals') { for (let x = 0; x < W; x++) { const y = 18 + Math.round(Math.sin(x / W * Math.PI) * 10); P.px(x, y, '#ffffff'); if (x % 7 === 0) for (let j = 1; j < 6; j++) for (let i = -(5 - j) / 2; i <= (5 - j) / 2; i++) P.px(x + i + 3, y + j, ['#ff7aa8', '#ffe27a', '#8ad8ff', '#b4ec90'][(x / 7) % 4]); } } }
        else if (kind === 'dock' || kind === 'sky') { grad([[0, '#6ab0ec'], [0.6, '#cde8fb'], [1, '#f8eef8']]); for (let i = 0; i < 5; i++) { const cx = R() * W, cy = 15 + R() * 60; P.ell(cx, cy, 12, 4, '#ffffff'); }
          if (kind === 'sky') { cloudSea(Math.round(H * 0.45), '#ffffff', '#ffe6f2', '#f2c8dc'); isle(30, Math.round(H * 0.56), 12, '#8fd474', '#b98a6c'); isle(85, Math.round(H * 0.66), 16, '#8fd474', '#b98a6c'); isle(60, Math.round(H * 0.8), 7, '#8fd474', '#b98a6c'); for (let i = 0; i < 30; i++) P.px(40 + i, 30 + Math.sin(i * 0.3) * 2, '#ffffff'); }
          else { cloudSea(Math.round(H * 0.55), '#ffffff', '#e6e2f8', '#cbc4ec'); isle(96, Math.round(H * 0.5), 10, '#8fd474', '#b98a6c'); for (let y = H - 50; y < H; y++) for (let x = 0; x < W; x++) { const pl = Math.floor((y - (H - 50)) / 6); P.px(x, y, (y - (H - 50)) % 6 === 0 ? '#97633a' : (hash(pl, x >> 4, 9) < 0.3 ? '#bb8250' : '#dba36a')); } P.rect(8, H - 64, 4, 18, '#7a5233'); P.rect(104, H - 64, 4, 18, '#7a5233'); } }
        else if (kind === 'shop' || kind === 'tower') { const wall = kind === 'tower' ? '#4a3a7a' : (tint || '#f6dfe8'); grad([[0, mix(wall, '#000000', 0.15)], [1, wall]]);
          for (let y = H - 52; y < H; y++) for (let x = 0; x < W; x++) P.px(x, y, (y - (H - 52)) % 8 === 0 ? '#8a5a3a' : (x + Math.floor((y - (H - 52)) / 8) * 9) % 24 === 0 ? '#a46c42' : '#c48a58');
          const wx = kind === 'tower' ? 34 : 64, wy = 34, ww = kind === 'tower' ? 52 : 40, wh = kind === 'tower' ? 52 : 46;
          for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) { const round = kind === 'tower' ? ((x - ww / 2) ** 2 + (y - wh / 2) ** 2 < (ww / 2) ** 2) : true; if (!round) continue; const edge = kind === 'tower' ? ((x - ww / 2) ** 2 + (y - wh / 2) ** 2 > (ww / 2 - 3) ** 2) : (x < 3 || y < 3 || x > ww - 4 || y > wh - 4 || x === ww >> 1 || y === wh >> 1); P.px(wx + x, wy + y, edge ? '#8a5a3a' : kind === 'tower' ? (hash(x, y, 2) < 0.04 ? '#ffffff' : mix('#1a1a4a', '#3a3a8a', y / wh)) : mix('#9fd6f8', '#e8f4fb', y / wh)); }
          if (kind === 'tower') { P.line(20, H - 52, 46, 110, '#c8a050'); P.line(21, H - 52, 47, 110, '#a07a30'); P.ell(47, 109, 4, 3, '#d8b860'); P.rect(14, H - 52, 16, 3, '#6a5a8a'); }
          else { for (let k = 0; k < 2; k++) { const sy = 38 + k * 26; P.rect(6, sy, 46, 3, '#a46c42'); for (let i = 0; i < 5; i++) { const px = 9 + i * 9, c = ['#ff7aa8', '#ffe27a', '#8ad8ff', '#b4ec90', '#c9a8ff'][(i + k) % 5]; P.rect(px, sy - 7, 6, 7, '#d8805a'); P.ell(px + 3, sy - 10, 3.5, 3, c); P.px(px + 2, sy - 11, '#ffffff'); } } P.rect(0, H - 70, W, 18, mix(wall, '#000000', 0.08)); P.rect(0, H - 70, W, 2, mix(wall, '#000000', 0.2)); } } }); }

    /* ---------- crops ---------- */
    // sh: root | bush | vine | flower | tall | gourd ; regrow = days to re-fruit after harvest
    const CROPS = {
      turnip: { n: 'Turnip', s: 0, seed: 20, days: 4, sell: 45, sh: 'root', c: '#f6efe4', c2: '#b37ad8', leaf: '#7cc96a' },
      strawberry: { n: 'Strawberry', s: 0, seed: 70, days: 8, sell: 95, regrow: 3, sh: 'bush', c: '#ff4d6a', c2: '#ffe27a', leaf: '#5fb85a' },
      tulip: { n: 'Tulip', s: 0, seed: 25, days: 6, sell: 60, sh: 'flower', c: '#ff7aa8', c2: '#ffc3d8', leaf: '#6fbf62' },
      tomato: { n: 'Tomato', s: 1, seed: 50, days: 9, sell: 70, regrow: 3, sh: 'vine', c: '#ff5a3c', c2: '#ff9a7a', leaf: '#4fae4a' },
      melon: { n: 'Melon', s: 1, seed: 80, days: 10, sell: 260, sh: 'gourd', c: '#a4e07e', c2: '#5aa94a', leaf: '#4fae4a' },
      sunflower: { n: 'Sunflower', s: 1, seed: 90, days: 7, sell: 130, sh: 'tall', c: '#ffd23f', c2: '#7a4a2a', leaf: '#5fb85a' },
      pumpkin: { n: 'Pumpkin', s: 2, seed: 100, days: 10, sell: 300, sh: 'gourd', c: '#f78a2a', c2: '#c9621e', leaf: '#6aa84a' },
      yam: { n: 'Sweet Yam', s: 2, seed: 60, days: 6, sell: 120, sh: 'root', c: '#c25a86', c2: '#e88ab0', leaf: '#7aa850' },
      moonflower: { n: 'Moonflower', s: 2, seed: 80, days: 8, sell: 160, sh: 'flower', c: '#bcd6ff', c2: '#ffffff', leaf: '#5f9a7a', glow: 1 },
      snowpea: { n: 'Snow Pea', s: 3, seed: 40, days: 5, sell: 75, regrow: 2, sh: 'vine', c: '#94da6e', c2: '#c8f0a8', leaf: '#4f9a6a' },
      frostlily: { n: 'Frost Lily', s: 3, seed: 70, days: 7, sell: 140, sh: 'flower', c: '#f4f8ff', c2: '#9cc6ef', leaf: '#5f9a8a' }
    };
    /* ---------- items ---------- */
    const IT = {
      hoe: { n: 'Hoe', t: 'tool', d: 'Till grass into soil.' }, can: { n: 'Watering Can', t: 'tool', d: 'Water crops. Refill at a pond or the well.' }, axe: { n: 'Axe', t: 'tool', d: 'Chop trees and twigs.' },
      pick: { n: 'Pickaxe', t: 'tool', d: 'Break rocks and crystals.' }, scythe: { n: 'Scythe', t: 'tool', d: 'Cut weeds. Harvest crops.' }, rod: { n: 'Fishing Rod', t: 'tool', d: 'Fish in ponds and off the cloud dock.' },
      wood: { n: 'Wood', t: 'mat', p: 2, sh: 'log' }, stone: { n: 'Stone', t: 'mat', p: 2, sh: 'stone' }, fiber: { n: 'Fiber', t: 'mat', p: 1, sh: 'fiber' }, ore: { n: 'Copper Ore', t: 'mat', p: 15, sh: 'ore' },
      quartz: { n: 'Sky Quartz', t: 'gem', p: 70, sh: 'gem', c: '#9fe6ff' }, moonc: { n: 'Moon Crystal', t: 'gem', p: 120, sh: 'gem', c: '#cdb8ff' },
      daffodil: { n: 'Daffodil', t: 'forage', p: 30, sh: 'flower', c: '#ffe066', s: 0 }, leek: { n: 'Wild Leek', t: 'forage', p: 45, sh: 'leek', c: '#e8f4d8', s: 0 },
      spiceberry: { n: 'Spice Berry', t: 'forage', p: 50, sh: 'berries', c: '#ff5a4a', s: 1 }, sweetpea: { n: 'Sweet Pea', t: 'forage', p: 40, sh: 'flower', c: '#d58aff', s: 1 },
      mushroom: { n: 'Mushroom', t: 'forage', p: 60, sh: 'mushroom', c: '#e86a4a', s: 2 }, blackberry: { n: 'Blackberry', t: 'forage', p: 35, sh: 'berries', c: '#4a3a7a', s: 2 },
      crocus: { n: 'Crocus', t: 'forage', p: 55, sh: 'flower', c: '#b48aff', s: 3 }, snowroot: { n: 'Snow Root', t: 'forage', p: 70, sh: 'leek', c: '#eef4ff', s: 3 },
      moonbloom: { n: 'Moonbloom', t: 'forage', p: 90, sh: 'flower', c: '#cfe0ff', glow: 1 },
      egg: { n: 'Egg', t: 'animal', p: 50, sh: 'egg' }, begg: { n: 'Big Egg', t: 'animal', p: 95, sh: 'egg', big: 1 },
      bread: { n: 'Fresh Bread', t: 'food', p: 50, eat: 40, sh: 'bread' }, tart: { n: 'Berry Tart', t: 'food', p: 180, eat: 90, sh: 'tart' }, coffee: { n: 'Coffee', t: 'food', p: 60, eat: 25, sh: 'cup', fast: 1 },
      soup: { n: 'Pumpkin Soup', t: 'food', p: 200, eat: 110, sh: 'bowl' }, cookie: { n: 'Star Cookie', t: 'food', p: 90, eat: 45, sh: 'cookie' },
      charm: { n: 'Petal Charm', t: 'special', sh: 'bouquet', d: 'Give it to someone at 8 hearts to ask them out.' },
      pendant: { n: 'Moon Pendant', t: 'special', sh: 'pendant', d: 'Give it to your sweetheart at 10 hearts to propose.' },
      sprinkler: { n: 'Sprinkler', t: 'place', sh: 'sprinkler', d: 'Place it on the farm. Waters the 8 tiles around it every morning.' }
    };
    const FISH = {
      cloudfin: { n: 'Cloudfin', p: 60, w: 'cloud', diff: 0.3, c: '#dfe8ff', c2: '#9fb8f0' },
      skykoi: { n: 'Sky Koi', p: 160, w: 'cloud', diff: 0.62, c: '#ffffff', c2: '#ff8a5a', seas: [0, 1], rare: 1 },
      glider: { n: 'Rainbow Glider', p: 230, w: 'cloud', diff: 0.72, c: '#ff9ad0', c2: '#8ad8ff', rain: 1 },
      moonray: { n: 'Moonray', p: 260, w: 'cloud', diff: 0.76, c: '#b9a8ff', c2: '#6a5ad8', night: 1 },
      snowpuff: { n: 'Snow Puff', p: 120, w: 'cloud', diff: 0.48, c: '#ffffff', c2: '#b8d8f8', seas: [3] },
      bluegill: { n: 'Bluegill', p: 40, w: 'pond', diff: 0.24, c: '#7fb8e8', c2: '#3f7ab8', seas: [0, 1, 2] },
      carp: { n: 'Pond Carp', p: 55, w: 'pond', diff: 0.34, c: '#c8b878', c2: '#8a7a48', seas: [0, 1, 2] },
      goldkoi: { n: 'Gold Koi', p: 300, w: 'pond', diff: 0.85, c: '#ffd23f', c2: '#ff8a2a', rare: 1 },
      mistfish: { n: 'Mistfish', p: 180, w: 'moon', diff: 0.6, c: '#e0d8ff', c2: '#9a8ad8', night: 1 }
    };
    Object.keys(FISH).forEach(k => IT[k] = Object.assign({ t: 'fish', sh: 'fish' }, FISH[k]));
    Object.keys(CROPS).forEach(k => { const c = CROPS[k]; IT[k] = { n: c.n, t: 'crop', p: c.sell, sh: 'crop', crop: k }; IT[k + '_s'] = { n: c.n + ' Seeds', t: 'seed', p: Math.round(c.seed / 2), sh: 'seed', crop: k, d: SEASN(c.s) + ' crop. ' + c.days + ' days' + (c.regrow ? ', keeps producing.' : '.') }; });
    function SEASN(s) { return ['Spring', 'Summer', 'Fall', 'Winter'][s]; }
    const FORAGE = [['daffodil', 'leek'], ['spiceberry', 'sweetpea'], ['mushroom', 'blackberry'], ['crocus', 'snowroot']];

    /* ---------- shops ---------- */
    const SHOPS = {
      store: { npc: 'pip', open: [540, 1020], title: "Pip's General Store", stock: G => [...Object.keys(CROPS).filter(k => CROPS[k].s === G.season && CROPS[k].sh !== 'flower').map(k => ({ id: k + '_s', price: CROPS[k].seed })), { id: 'coop', price: 500, need: { wood: 60, stone: 30 }, once: 'coop' }, { id: 'chicken', price: 200, req: 'coop' }] },
      bakery: { npc: 'elio', open: [420, 900], title: 'Sunrise Bakery', stock: G => [{ id: 'bread', price: 60 }, { id: 'coffee', price: 80 }, { id: 'cookie', price: 110 }, { id: 'tart', price: 220 }, ...(G.season === 2 ? [{ id: 'soup', price: 240 }] : [])] },
      florist: { npc: 'wren', open: [540, 960], title: "Wren's Florist", stock: G => [...Object.keys(CROPS).filter(k => CROPS[k].s === G.season && CROPS[k].sh === 'flower').map(k => ({ id: k + '_s', price: CROPS[k].seed })), { id: 'charm', price: 300 }] },
      workshop: { npc: 'juni', open: [540, 840], title: "Juni's Workshop", stock: G => [{ id: 'sprinkler', price: 250, need: { stone: 15, ore: 1 } }, { id: 'bridge', price: 500, need: { wood: 40, stone: 25 }, once: 'moonBridge' }] }
    };
    const SPECIAL_BUY = { coop: { n: 'Chicken Coop', d: 'Built overnight next to your cottage.' }, chicken: { n: 'Chicken', d: 'Lays an egg every morning. Pet it daily!' }, bridge: { n: 'Repair Moon Bridge', d: 'Juni rebuilds the bridge to Moon Isle overnight.' } };

    /* ---------- the villagers ---------- */
    const SPOTS = { fountain: [70, 47, 0], fountain2: [74, 47, 2], plaza_n: [72, 42, 1], plaza_s: [71, 50, 3], plaza_e: [77, 46, 2], plaza_w: [66, 46, 0], bench_n: [68, 42, 1], bench_w: [67, 48, 3], bench_e: [77, 48, 3],
      bakery_front: [69, 38, 1], store_front: [61, 42, 1], dock_end: [66, 69, 1], dock_mid: [67, 66, 1], bridge_east: [52, 45, 2], pond_grove: [31, 20, 0], meadow: [19, 21, 1], grove_north: [30, 12, 3], tower_front: [86, 58, 1], kai_front: [57, 53, 1],
      farm_mail: [23, 45, 3], farm_porch: [16, 44, 1], farm_field: [27, 48, 1], moon_over: [20, 77, 1], moon_shrine: [14, 74, 3], plaza_c: [72, 49, 3] };
    const NPCS = {
      wren: { name: 'Wren', pron: 'she', col: '#f28ab6', bday: [0, 7], home: 'florist', work: 'florist',
        look: { skin: '#fde3d4', hair: '#f6a3c6', style: 'braid', eye: '#4fb486', top: '#9ad6ad', top2: '#fff6ee', acc: 'daisy' },
        love: ['tulip', 'sunflower', 'frostlily', 'daffodil', 'tart'], like: ['strawberry', 'moonflower', 'crocus', 'sweetpea', 'cookie', 'moonbloom'], hate: ['stone', 'ore', 'fiber', '#fish'],
        sched: [[480, 'in'], [960, 'meadow'], [1140, 'bench_n'], [1260, 'in']], rainSched: [[480, 'in'], [1140, 'bench_n'], [1230, 'in']],
        intro: 'Oh! You must be the new farmer. I\'m Wren, I run the flower shop. If you ever grow something pretty... I\'d love to see it.',
        low: ['The tulips opened a little wider today. I think they like the sea breeze.', 'Do you hear the wind chimes on the bakery? Elio hung them crooked on purpose.', 'I\'m not very good at talking... flowers are easier. They don\'t mind if you pause.', 'If a flower droops, don\'t give up on it. Sometimes it\'s just tired.'],
        mid: ['I pressed a petal from the bridge flowers for you. ...It\'s in my book. Never mind, I\'ll show you later.', 'My grandmother planted the first garden on these islands. Everything blooming here came from her seeds.', 'You smell like fresh soil. That\'s... a compliment, I promise!', 'When the clouds turn pink at dusk, I always close the shop five minutes early.'],
        high: ['I saved the first bloom of the season for you. Don\'t laugh, but I talked to it about you.', 'Being around you is like the first warm day of spring. Everything just... opens.', 'I used to arrange bouquets for other people\'s love stories. I never thought I\'d want one of my own.', 'Will you walk me home later? The petals on the path look nicer with two people.'],
        dating: ['I\'ve started putting your favourite flowers in the window. So you\'d know I\'m thinking of you.', 'Everyone\'s teasing me about you. I don\'t mind. I really don\'t mind.', 'Hold still. ...There. A petal was in your hair. I\'m keeping it.'],
        married: ['Good morning, love. The farm looks so happy when you\'re in it.', 'I planted a little flower by the door for every day we\'ve been married. It\'s getting crowded!', 'Come home safe, okay? I\'ll have tea waiting.', 'Sometimes I just watch you work and think... I\'m so lucky.'],
        rain: 'Rain days are my favourite. The whole island smells like a fresh bouquet.', seas: ['Spring! Everything is waking up. Me too, a little.', 'Summer flowers are so loud. I love them anyway.', 'Fall colours make every bouquet look like a sunset.', 'Winter flowers are rare. That\'s what makes them precious.'],
        bdl: 'You remembered my birthday?! I... I don\'t know what to say. Thank you. Truly.',
        g: { love: ['Oh! This is... this is perfect. How did you know?', 'b'], like: ['That\'s so thoughtful. Thank you!', 'h'], neu: ['Oh, thank you. That\'s kind of you.', 'n'], hate: ['Oh... um. Thank you? I\'ll find... a place for it.', 's'] },
        fest: ['Your hand is warm. ...Sorry! I mean, lead the way.', 'I wished for more days like this one. With you in them.', 'Half for you, half for me. That\'s how sweet things should be.', 'A shooting star! Did you wish? ...Me too. Don\'t tell me yours.'],
        charm: 'A Petal Charm... for me? I\'ve made a hundred of these for other people. ...Yes. Yes, a thousand times yes.', propose: 'The Moon Pendant... {name}, I\'d love to share every season with you. Yes!', vow: 'I promise to keep our home full of flowers, and our hearts full of spring.',
        ev: [
          { h: 2, t: 'The Wilted Rose', bg: 'shop', tint: '#f9d3e3', s: [['Wren is hunched over a vase, holding a drooping pink rose.', 's', 1], ['It was for Pip\'s anniversary. I grew it for weeks and it wilted overnight.', 's'], ['Everything I touch today goes wrong...', 's'],
            ['?', [['It\'s still beautiful, even like this.', 30, [['...You really think so? Maybe it\'s just resting.', 'b']]], ['Let\'s pick wildflowers for Pip instead. Together.', 50, [['Together? ...Okay. I\'d like that a lot.', 'h'], ['Pip\'s going to love them. Wild things are the best gifts.', 'h']]], ['It\'s just a flower.', -20, [['...Right. Just a flower.', 's']]]]]] },
          { h: 5, t: 'Grandmother\'s Seed', bg: 'meadow', s: [['You find Wren kneeling in the grove meadow, holding something tiny.', 'n', 1], ['This seed is from my grandmother\'s garden. The very last one. It\'s never sprouted.', 'n'], ['Every spring I try to plant it, and every spring I lose my nerve. What if it doesn\'t grow?', 's'],
            ['?', [['Plant it on my farm. We\'ll grow it together.', 60, [['On your farm...? With you watching over it?', 'b'], ['Grandma would have liked you. I\'m sure of it.', 'h']]], ['Keep it safe. Some things are meant to be kept.', 30, [['Maybe you\'re right. Some hope is better kept in a pocket.', 'n']]], ['It\'s probably dead by now.', -30, [['...Maybe. I\'d rather not know.', 's']]]]]] },
          { h: 8, t: 'Moonlit Bloom', bg: 'night', s: [['Wren pulls you to the edge of the island. Below, the clouds glow silver.', 'b', 1], ['There\'s a flower that only opens under a full moon. I\'ve waited three years to show someone.', 'b'], ['...There! Look! It\'s opening!', 'o'], ['{name}, I— I\'m really glad it\'s you here.', 'b'],
            ['?', [['Hold her hand.', 70, [['...Oh. Your hand fits mine. Like it was grown for it.', 'b'], ['Let\'s stay until it closes. Just a little longer.', 'b']]], ['Tell her it\'s the most beautiful thing you\'ve seen.', 40, [['The flower? ...Oh. Oh, you meant— never mind!', 'b']]], ['Yawn. It\'s really late.', -40, [['Oh! Of course. I\'m sorry I kept you.', 's']]]]]] }
        ] },
      elio: { name: 'Elio', pron: 'he', col: '#f0a25e', bday: [1, 4], home: 'bakery', work: 'bakery',
        look: { skin: '#eab592', hair: '#b85a2c', style: 'curly', eye: '#9a5a2a', top: '#fbf6ee', top2: '#e8534e', acc: 'flour' },
        love: ['strawberry', 'egg', 'begg', 'melon', 'pumpkin'], like: ['tomato', 'turnip', 'coffee', 'blackberry', 'spiceberry', 'yam'], hate: ['#fish', 'fiber', 'stone'],
        sched: [[360, 'in'], [900, 'fountain'], [1020, 'bridge_east'], [1140, 'plaza_s'], [1260, 'in']], rainSched: [[360, 'in']],
        intro: 'Hey hey! New face! I\'m Elio. Sunrise Bakery, best croissants in the sky. First pastry\'s on the house. The second one too, honestly.',
        low: ['Up at four every morning. The ovens don\'t care how sleepy I am.', 'Pro tip: if you can smell cinnamon from the bridge, the buns just came out.', 'Pip says I put too much butter in everything. Pip is wrong.', 'You\'ve got flour on your... oh wait, no, that\'s just me.'],
        mid: ['I tried a strawberry-cloud cake today. It floated away. Kidding! ...Mostly.', 'Bring me something fresh from your farm and I\'ll bake it into something legendary.', 'Sometimes I wonder if I\'ll ever leave these islands. Then I smell the bread and think, nah.', 'You always come by right when I take a break. Coincidence? I think not.'],
        high: ['I made a new recipe. It\'s called "the {name}". It\'s sweet and it shows up when I need it most.', 'When I\'m baking at dawn, I wonder if you\'re awake yet.', 'My mom used to say the secret ingredient is whoever you\'re baking for.', 'Stay a little longer? The next batch is almost done. ...And I like the company.'],
        dating: ['I\'ve been practising heart-shaped cookies. I\'ve burnt forty. Worth it.', 'Everyone in town knows. Pip winked at me. PIP. WINKED.', 'You\'re my favourite part of every day. Second is croissants. Close second.'],
        married: ['Morning! Breakfast\'s on the porch. Don\'t argue, eat.', 'I love waking up before you so the house smells like home.', 'Our kitchen is tiny but it\'s my favourite bakery in the world.', 'Go get \'em, farmer. Something warm will be waiting tonight.'],
        rain: 'Rainy day special: hot cocoa and soggy customers. I love it.', seas: ['Spring means strawberry everything. Strawberry bread. Strawberry buns. Not soup. Probably.', 'It\'s too hot for the ovens. I\'m baking anyway. I\'m a professional.', 'Pumpkin season! The best season. Fight me.', 'Winter means cinnamon, cocoa, and everyone huddled in my bakery. Perfect.'],
        bdl: 'For me?! On my birthday?! Okay, you\'re officially my favourite customer. Don\'t tell anyone.',
        g: { love: ['No WAY. This is perfect! I\'m already thinking of recipes!', 'h'], like: ['Ooh, nice! Thanks!', 'h'], neu: ['Ha, thanks! I\'ll find a use for it.', 'n'], hate: ['Ah... yeah, maybe keep this one away from the food.', 's'] },
        fest: ['Careful, I\'ve been told I dance like a croissant. Flaky. ...You laughed! Worth it.', 'I wished for a bakery with two names on the sign. ...Too much? Too much.', 'Caramel on your nose. No, other side. ...Okay I\'ll get it.', 'Make a wish! Mine already came true. It\'s standing right here.'],
        charm: 'Wait, is this... are you asking me out? YES. Sorry. I mean... yes, I\'d like that a lot.', propose: 'Are you serious?! Yes! YES! I\'m going to bake us the biggest cake these islands have ever seen!', vow: 'I promise warm bread every morning and a warm hand every night.',
        ev: [
          { h: 2, t: 'Burnt Batch', bg: 'shop', tint: '#fbd9bf', s: [['Smoke pours out of the bakery door. Elio stumbles out, coughing.', 'o', 1], ['The festival order! Two hundred buns, all charcoal! Pip\'s going to kill me!', 's'], ['...Okay. Okay. Deep breaths. I can fix this. Probably.', 's'],
            ['?', [['Roll up your sleeves and help him knead a new batch.', 50, [['You\'d do that? Flour everywhere, no regrets?', 'h'], ['...You\'re a natural. Don\'t tell anyone, but yours look better than mine.', 'b']]], ['Laugh with him. It\'s pretty funny.', 40, [['Ha! It IS funny, isn\'t it? Two hundred tiny meteors.', 'h']]], ['Back away slowly.', -20, [['Right. Smart. I\'d avoid me too.', 's']]]]]] },
          { h: 5, t: 'The Fair Pie', bg: 'sunset', s: [['Elio is sitting on the bridge, staring at a crumpled entry form.', 'n', 1], ['The Harvest Fair pie contest. I\'ve wanted to enter since I was a kid.', 'n'], ['But what if I\'m just... the guy who makes bread? Not special. Just there.', 's'],
            ['?', [['Let\'s practise together tonight. I\'ll be your taste tester.', 60, [['A taste tester? Dangerous job. Long hours. Paid in pie.', 'h'], ['...Thanks. I think I can do it with you there.', 'b']]], ['You\'re the best baker in the sky. Enter.', 50, [['You really believe that? ...Okay. I\'m entering. You\'re coming.', 'h']]], ['Maybe stick with bread.', -30, [['...Yeah. Yeah, maybe.', 's']]]]]] },
          { h: 8, t: 'Sunrise', bg: 'dawn', s: [['Before dawn, Elio knocks on your door holding two warm buns.', 'h', 1], ['Come on! You have to see the sunrise from the bridge. Bakers\' secret.', 'h'], ['The clouds turn gold, then pink. He\'s quiet for once.', 'b', 1], ['I\'ve watched a thousand sunrises alone. This is the first one I didn\'t want to end.', 'b'],
            ['?', [['Lean on his shoulder.', 70, [['...Oh. Okay. Wow. Don\'t move. Never move.', 'b']]], ['"Best breakfast of my life."', 40, [['Right?! Wait till you try the cinnamon one. ...It\'s for you. Everything\'s for you.', 'h']]], ['Fall back asleep on the railing.', -30, [['Ha... I\'ll wake you when it\'s over. Too early, huh?', 's']]]]]] }
        ] },
      juni: { name: 'Juni', pron: 'she', col: '#3fb8b0', bday: [2, 9], home: 'workshop', work: 'workshop',
        look: { skin: '#f4d0b2', hair: '#3ab8ae', style: 'short', eye: '#e8a43a', top: '#5b80bd', top2: '#f2e6d6', acc: 'goggles' },
        love: ['quartz', 'ore', 'moonc', 'coffee'], like: ['stone', 'wood', 'egg', 'cookie', 'sunflower', 'soup'], hate: ['tulip', 'daffodil', 'sweetpea', 'fiber'],
        sched: [[480, 'in'], [840, 'dock_end'], [1080, 'plaza_e'], [1200, 'in']], rainSched: [[480, 'in']],
        intro: 'Whoa, a new islander! I\'m Juni. Inventor. Engineer. Occasional crash-tester. If anything breaks, bring it to me. If I broke it, also bring it to me.',
        low: ['Did you know clouds are mostly tiny water droplets? I\'m going to surf them someday.', 'I built a robot to sweep my shop. It swept itself off the dock.', 'Bring me Sky Quartz if you ever find any! For science! Also it\'s shiny.', 'The old bridge to Moon Isle broke ages ago. I could fix it with enough wood and stone.'],
        mid: ['My glider flew for eleven whole seconds today! New record!', 'You\'ve got good hands. Ever thought about tinkering? I could teach you.', 'Rowan says I talk too fast. I say he listens too slow.', 'I keep a list of every island I can see from the dock. Someday I\'ll visit all of them.'],
        high: ['I named my newest prototype after you. It\'s my best one. Don\'t tell the others.', 'When I\'m with you, I don\'t feel like I need to fly away anywhere.', 'I wrote your coffee order in my blueprint notebook. For efficiency. Definitely not because I like you.', 'Want to watch the sunset from the workshop roof? I built a bench. For two.'],
        dating: ['I\'m building something for us. It\'s a surprise. It might explode. Romantically.', 'You make my head go all quiet. Nobody\'s ever done that.', 'Hold my wrench? ...Okay, now hold my hand.'],
        married: ['Morning! I fixed the squeaky door. And the well. And possibly the cat.', 'Our home is the best thing I\'ve ever built. That we\'ve built.', 'I\'ll be tinkering on the porch. Our porch! Still not used to that.', 'Fly safe today. Figuratively. You don\'t have a glider. Yet.'],
        rain: 'Rain\'s perfect for testing waterproof gear! ...It is not waterproof.', seas: ['Spring winds are perfect for glider tests!', 'Summer thermals! My glider loves them.', 'Fall is blueprint season. This year\'s is a secret.', 'Winter is for indoor projects. And cocoa. Mostly cocoa.'],
        bdl: 'You remembered?! I didn\'t even remember! This is the best birthday ever!',
        g: { love: ['WHOA. Do you know how useful this is?! You\'re amazing!', 'h'], like: ['Nice! I can use this!', 'h'], neu: ['Huh, thanks!', 'n'], hate: ['Flowers? Uh... it\'ll look great next to my scrap pile.', 's'] },
        fest: ['I calculated the perfect dance step. Then you smiled and I forgot all the math.', 'I built a lantern that never comes down. So our wish stays up there forever.', 'Did you know caramel is basically a sticky engineering material? ...I\'m nervous. Hi.', 'Every shooting star is a tiny rock on fire. I\'m also on fire. Emotionally.'],
        charm: 'Is that... a Petal Charm? For ME? My brain just stopped. Okay it\'s back. YES!', propose: 'A Moon Pendant?! {name}, I\'d build a whole new world with you. Yes!', vow: 'I promise to fix anything that breaks, and never let us break.',
        ev: [
          { h: 2, t: 'Crash Landing', bg: 'dock', s: [['A glider screams overhead and skids across the dock, scattering feathers and bolts.', 'o', 1], ['Juni pops up from the wreck, goggles crooked, grinning.', 'h', 1], ['Did you SEE that?! Eleven seconds of flight! Then about one second of not-flight.', 'h'],
            ['?', [['That was so cool!', 60, [['RIGHT?! Finally, someone who gets it!', 'h'], ['Next version, you\'re my co-pilot. No arguments.', 'b']]], ['Are you okay?! You\'re bleeding a little.', 40, [['Oh! Huh. Didn\'t notice. ...Thanks for worrying.', 'b']]], ['You could\'ve hurt someone.', -20, [['...Yeah. Yeah, I know. Sorry.', 's']]]]]] },
          { h: 5, t: 'Blueprints', bg: 'shop', tint: '#d6e6f4', s: [['Juni spreads a huge blueprint across her workbench.', 'n', 1], ['It\'s a glider for two. Wider wings, double harness, cup holders.', 'h'], ['Everyone says I\'ll never get it to fly. Maybe they\'re right.', 's'],
            ['?', [['I\'d fly with you anywhere.', 60, [['Anywhere? Even past the edge of the map?', 'b'], ['...Then I\'d better make it really good.', 'b']]], ['Show me how to help build it.', 50, [['Seriously? Grab a wrench, partner!', 'h']]], ['Is it safe?', 0, [['Absolutely not! That\'s what makes it fun. ...I\'ll make it safe. For you.', 'h']]]]]] },
          { h: 8, t: 'Over the Clouds', bg: 'sky', s: [['The glider lifts off the dock. The islands shrink beneath you, small and green and perfect.', 'h', 1], ['It works! It WORKS! {name}, we\'re flying!', 'h'], ['She stops cheering and just looks at you.', 'b', 1], ['I always wanted to fly away from everything. Now I just want to fly toward you.', 'b'],
            ['?', [['Hold on tight to her.', 70, [['...My heart is doing loop-the-loops. That\'s bad for steering.', 'b']]], ['"Look! You can see the farm!"', 40, [['Our— your farm! It looks like a little quilt!', 'h']]], ['"I think I\'m going to be sick."', -20, [['Okay! Landing! Landing now!', 'o']]]]]] }
        ] },
      rowan: { name: 'Rowan', pron: 'he', col: '#5b7fb8', bday: [3, 3], home: 'dockhouse', work: null,
        look: { skin: '#c88d68', hair: '#2e2a3a', style: 'short', eye: '#5a8ad0', top: '#2f4b6c', top2: '#d8cbb0', acc: 'beanie' },
        love: ['skykoi', 'moonray', 'goldkoi', 'pumpkin', 'soup'], like: ['#fish', 'bread', 'yam', 'coffee', 'mushroom'], hate: ['tart', 'cookie', 'sunflower'],
        sched: [[360, 'dock_end'], [720, 'pond_grove'], [1020, 'bench_w'], [1200, 'in']], rainSched: [[360, 'dock_mid'], [1080, 'in']],
        intro: '...Rowan. I ferried you in this morning. Welcome to the isles. If you need anything, you know where the boat is.',
        low: ['Clouds are calm today.', 'Fish bite better at dawn. Or when you stop trying so hard.', '...Mm.', 'The boat needs paint. Most things do, eventually.'],
        mid: ['You\'re out early. Good. The best part of the day is before anyone talks.', 'My father built that boat. Every plank. I keep it running.', 'Caught a Sky Koi this morning. Let it go. It looked like it had somewhere to be.', 'You can sit, if you want. You don\'t have to talk.'],
        high: ['I wrote about you in my journal. One line. It took me an hour.', 'The clouds feel less empty these days.', 'Come fishing at night sometime. The Moonrays glow. You\'d like it.', '...I\'m glad you came to the islands. I mean that.'],
        dating: ['I\'m not good with words. But I\'m good at staying. I\'ll stay.', 'Made you a lure. It\'s shaped like a heart. Terrible at catching fish.', 'You. Me. The dock at dusk. That\'s all I need.'],
        married: ['Morning. Fed the chickens. Watched the sunrise. Thought about you.', 'The house is warmer with you in it. ...Don\'t make me say that twice.', 'Brought in a big catch. Dinner\'s taken care of.', 'Careful near the edges today. Wind\'s picking up.'],
        rain: 'Rain on the clouds sounds like applause. My father used to say that.', seas: ['Spring winds. Rough crossings.', 'Summer\'s good for fishing. Long evenings.', 'Fall clouds go gold at sunset. Worth staying up for.', 'Winter. Cold hands. Warm stove. It\'s enough.'],
        bdl: '...You remembered. Thank you. Really.',
        g: { love: ['...This is perfect. Thank you.', 'b'], like: ['Good. Thanks.', 'h'], neu: ['Thanks.', 'n'], hate: ['...Not for me. But thanks.', 's'] },
        fest: ['I don\'t dance. ...For you, I\'ll try. Don\'t step on my boots.', 'My father said lanterns carry your words to the people who need them. Mine\'s for you.', 'Too sweet. ...Give me another bite anyway.', 'The stars look closer tonight. Or maybe it\'s just you.'],
        charm: '...For me? I— yes. I\'ve been hoping. I just didn\'t know how to say it.', propose: '{name}... yes. Every day. For the rest of them.', vow: 'I promise to be your harbour, in every storm.',
        ev: [
          { h: 2, t: 'Mending Nets', bg: 'dock', s: [['Rowan sits on the dock, untangling a huge fishing net in silence.', 'n', 1], ['...Hold this end. Pull when I say.', 'n'], ['You work together for a while. The clouds roll by underneath.', 'n', 1],
            ['?', [['Sit quietly with him.', 60, [['...Thanks. Most people need to fill the quiet.', 'h'], ['You don\'t. I like that.', 'b']]], ['Ask about the boat.', 40, [['My father built it. Before the storm took him. ...It\'s all I have of him.', 's']]], ['Say fishing is boring.', -30, [['...Then go.', 's']]]]]] },
          { h: 5, t: 'The Compass', bg: 'night', s: [['You find Rowan on the dock at night, holding an old brass compass.', 'n', 1], ['It was my father\'s. It doesn\'t point north. It points home. Always has.', 'n'], ['Lately it\'s been pointing... somewhere new. Toward the farm.', 'b'],
            ['?', [['"Maybe it knows something you don\'t."', 60, [['...Maybe. Or maybe I already know.', 'b']]], ['"He\'d be proud of you, Rowan."', 50, [['...You think so? I hope so. Thank you.', 'h']]], ['"It\'s probably just broken."', -30, [['...Probably.', 's']]]]]] },
          { h: 8, t: 'Night Fishing', bg: 'night', s: [['Rowan rows you out onto the cloud sea. Moonrays glide beneath the boat, glowing soft blue.', 'n', 1], ['My father brought me here when I was small. I never brought anyone else.', 'b'], ['...I don\'t want to bring anyone else. Just you.', 'b'],
            ['?', [['Lean on his shoulder.', 70, [['...Stay like that. The fish can wait.', 'b']]], ['Ask him to sing.', 60, [['...You heard about that? Fine. One song. Don\'t laugh.', 'b'], ['He sings, low and a little off-key. It\'s perfect.', 'h', 1]]], ['Try to catch a Moonray.', 0, [['Ha. Go on. They\'re faster than they look.', 'h']]]]]] }
        ] },
      marisol: { name: 'Marisol', pron: 'she', col: '#9a7ad8', bday: [3, 9], home: 'tower', work: null,
        look: { skin: '#ecc9b4', hair: '#4b3c7c', style: 'long', eye: '#b48ae8', top: '#6a50a0', top2: '#f2ebff', acc: 'glasses' },
        love: ['moonflower', 'moonc', 'frostlily', 'coffee', 'moonbloom'], like: ['quartz', 'snowpea', 'cookie', 'mushroom', 'crocus', 'moonray'], hate: ['fiber', 'egg', 'begg'],
        sched: [[360, 'in'], [660, 'tower_front'], [900, 'grove_north'], [1140, 'moon_over|bench_e'], [1380, 'in']], rainSched: [[360, 'in']],
        intro: 'Hm. A new star in our little constellation. I\'m Marisol. I watch the sky from the tower. Try not to be too bright, you\'ll ruin my observations.',
        low: ['The sky is clearer from the islands than anywhere. No city lights. Just us and the dark.', 'I sleep until noon. The stars keep a late schedule.', 'You\'re staring. Do I have stardust on my face again?', 'Every star you see is a message sent long ago. Most of them just say "hello".'],
        mid: ['A comet passes the islands every hundred years. It\'s coming back soon. I intend to be awake.', 'You\'re easier to talk to than most people. Like the quiet between two stars.', 'I named a dim little star after you. Don\'t get a big head about it, it\'s very dim.', 'If you ever can\'t sleep, the tower door is open. I make terrible tea, but plenty of it.'],
        high: ['I used to think the sky was the most beautiful thing on these islands. I was wrong.', 'When you\'re near, I forget to look up. That\'s never happened before.', 'Stay for the meteor shower tonight? I brought two blankets. Purely for science.', 'You\'re my favourite constellation. ...Pretend I said something cooler.'],
        dating: ['I\'ve charted every night we\'ve spent together. It\'s becoming a very large map.', 'You\'re the one star I don\'t want to observe from a distance.', 'Kiss me before the comet comes. It\'s tradition. I just invented it.'],
        married: ['Morning, sleepyhead. ...I know, I\'m usually the sleepyhead.', 'I moved my telescope to our window. Now I can watch the stars and you.', 'Don\'t work too hard. The stars will still be there tonight. So will I.', 'Our home has the best view in the universe. I would know.'],
        rain: 'Clouds over the clouds. No stars tonight. ...Read with me instead?', seas: ['Spring nights are short. Unfortunate.', 'Summer meteor showers. My favourite time of year.', 'Fall nights are crisp and clear. Perfect seeing.', 'Winter skies are the deepest. You can see forever.'],
        bdl: 'For me? ...Thank you. I didn\'t think anyone knew. I\'m genuinely touched.',
        g: { love: ['Oh... this is lovely. You understand me better than I thought.', 'b'], like: ['How thoughtful. Thank you.', 'h'], neu: ['Thank you. I\'ll put it somewhere sensible.', 'n'], hate: ['...Is this a test? I\'m failing it emotionally.', 's'] },
        fest: ['I don\'t dance. I orbit. ...Fine, I\'ll dance. Only with you.', 'Lanterns are just homemade stars. Ours is the brightest. I checked.', 'Sugar, sunset, and you. An acceptable combination.', 'There. Three at once. I\'ve waited my whole life for a night like this. I didn\'t expect company.'],
        charm: 'A Petal Charm. ...I\'ve calculated the odds of this a hundred times. I never dared hope. Yes.', propose: 'Under all these stars, you choose me? ...Yes, {name}. Always yes.', vow: 'I promise to find you in every sky, no matter how dark it gets.',
        ev: [
          { h: 2, t: 'The Tower', bg: 'tower', s: [['Marisol waves you up to the top of Starwatch Tower. A brass telescope points at the sky.', 'n', 1], ['Look. That little ringed planet. It only rises over the isles for a week each year.', 'h'], ['Most people say "neat" and leave.', 'n'],
            ['?', [['"What do you see when you look up?"', 60, [['...No one\'s ever asked me that. I see everyone who ever looked up before me.', 'b']]], ['"It\'s beautiful."', 40, [['It is, isn\'t it? I\'m glad you think so too.', 'h']]], ['"Neat. Can we go? It\'s late."', -20, [['...Of course. Good night.', 's']]]]]] },
          { h: 5, t: 'A Lonely Star', bg: 'night', s: [['You find Marisol at the north cliff of the grove, wrapped in a blanket, alone.', 'n', 1], ['Do you know why I love the stars? They\'re always there. They never leave.', 's'], ['People do. My whole life, people have left. So I stopped letting them close.', 's'],
            ['?', [['"You\'re not alone anymore."', 60, [['...Don\'t say that unless you mean it. ...You mean it. Oh.', 'b']]], ['Sit next to her under the blanket.', 60, [['...Warm. You\'re warm. Stay a while?', 'b']]], ['"Stars die too, you know."', -30, [['...I know. Thank you for the reminder.', 's']]]]]] },
          { h: 8, t: 'The Comet', bg: 'comet', s: [['On Moon Isle, the hundred-year comet blazes across the sky. Marisol is completely silent.', 'o', 1], ['I\'ve waited my whole life for this. And all I can think about is that you\'re here.', 'b'], ['Make a wish with me? They say a comet wish comes true before it returns.', 'b'],
            ['?', [['Make a wish with her.', 70, [['...Did you wish for what I wished for? Don\'t tell me. Just... stay.', 'b']]], ['Kiss her cheek.', 70, [['Oh. ...My wish just came true early.', 'b']]], ['Take a photo for her research.', 20, [['Practical. I appreciate that. ...But I\'d rather remember this with my eyes.', 'n']]]]]] }
        ] },
      kai: { name: 'Kai', pron: 'they', col: '#f0883e', bday: [1, 9], home: 'kaihome', work: null,
        look: { skin: '#8d5b3d', hair: '#2a1e24', style: 'locs', eye: '#4a3020', top: '#ef7d3c', top2: '#f6ead6', acc: 'bandana' },
        love: ['melon', 'sunflower', 'tart', 'spiceberry'], like: ['strawberry', 'tomato', 'bread', 'cookie', 'egg', 'turnip'], hate: ['stone', 'ore', 'moonc'],
        sched: [[480, 'in'], [540, 'farm_mail'], [660, 'plaza_c'], [900, 'bakery_front'], [1080, 'fountain2'], [1260, 'in']], rainSched: [[480, 'in'], [540, 'farm_mail'], [720, 'in']],
        intro: 'Yo! Mail delivery and live music, all in one courier! I\'m Kai. If you get a letter, it came from me. If you hear singing, also me.',
        low: ['Mail\'s done, now it\'s guitar time! Wanna hear a song about turnips? It\'s a banger.', 'Don\'t tell anyone but I read the postcards. Not the letters! Just the postcards.', 'Every island has its own rhythm. Yours goes kind of... clop clop, splash. Very farm-core.', 'Wren writes the prettiest letters. Elio\'s just say COME TO THE BAKERY in all caps.'],
        mid: ['I\'m writing a song about the isles. Can I put you in the second verse?', 'I deliver everyone\'s love letters. Never gotten one myself. Funny, huh?', 'You\'ve got a good laugh. I might sample it.', 'Sometimes I play at the dock at night and Rowan pretends he isn\'t listening.'],
        high: ['I finished the song. The whole chorus is about you. Is that weird? That\'s weird. I\'m keeping it.', 'You make my days feel like a song with a really good bridge.', 'I take the long route past your farm. Every day. On purpose.', 'Wanna duet at the next festival? You don\'t have to sing. You can just... be there.'],
        dating: ['I wrote you a love letter. Then I delivered it to myself by accident. Classic.', 'Every song sounds better since we started dating. That\'s science. Ask Juni.', 'Can I hold your hand on the walk home? For rhythm purposes.'],
        married: ['Morning, sunshine! Already delivered the mail. And a kiss. Check your cheek.', 'Our house sounds like music now. Even the chickens are on beat.', 'Working on our album. Track one: "Breakfast". Track two: "You".', 'Go grow stuff! I\'ll be strumming on the porch.'],
        rain: 'Rain\'s the best drummer on the islands. Listen to it go!', seas: ['Spring songs are all about new beginnings. Corny! I love it.', 'Summer is festival season. My season.', 'Fall is for slow songs. Sad ones. Good ones.', 'Winter means indoor concerts. Bring blankets!'],
        bdl: 'Wait, a present for me?! Hold on, I have to write a song about this immediately.',
        g: { love: ['No way! This is my FAVOURITE! You\'re the best!', 'h'], like: ['Ooh, nice! Thanks!', 'h'], neu: ['Thanks! Appreciate it.', 'n'], hate: ['Ahh... I\'ll write a sad song about this one.', 's'] },
        fest: ['Five, six, seven, eight! ...Okay I lost count. Just keep holding my hand.', 'I wrote our names on the lantern. In big letters. The sky should know.', 'Bite for bite, verse for verse. That\'s our deal now.', 'Every star that falls tonight is a note. We\'re making a song, you and me.'],
        charm: 'A Petal Charm?! For me?! I\'ve delivered a hundred of these and never got one! YES! Wait, let me sing it. YESSS!', propose: '{name}! Yes! A thousand verses of yes!', vow: 'I promise you a song for every day, and every one of them will be about you.',
        ev: [
          { h: 2, t: 'Writer\'s Block', bg: 'sunset', s: [['Kai sits on the plaza fountain, guitar in their lap, scowling at a notebook.', 's', 1], ['Three weeks. Three weeks and I can\'t finish one chorus.', 's'], ['What do people even want to hear about?', 'n'],
            ['?', [['"Sing about what makes you happy."', 60, [['What makes me happy... huh. That\'s easy, actually. ...Oh. Oh no. It\'s you.', 'b']]], ['"Sing about the clouds."', 40, [['Clouds! Fluffy, drifty, mysterious! I can work with clouds!', 'h']]], ['"Maybe music isn\'t your thing."', -40, [['...Wow. Okay. Thanks.', 's']]]]]] },
          { h: 5, t: 'The Letter', bg: 'shop', tint: '#fbe7c6', s: [['Kai rushes up, out of breath, holding an envelope with your name on it.', 'o', 1], ['Special delivery for {name}! From... oh no.', 'o'], ['That\'s... that\'s my handwriting. I wrote this and never meant to send it. Can I have it back?', 'b'],
            ['?', [['Read it anyway.', 60, [['Nooo! ...Okay. Yes. Everything in there is true. Every word.', 'b']]], ['Hand it back gently.', 50, [['...Thank you. I\'ll give it to you properly. When I\'m brave.', 'b']]], ['Read it out loud to everyone.', -40, [['...I can\'t believe you did that.', 's']]]]]] },
          { h: 8, t: 'Rooftop Concert', bg: 'lantern', s: [['Kai brings you to the bakery rooftop. Lanterns sway over the plaza below.', 'h', 1], ['I finally finished it. The song. It\'s called "{name}". Obviously.', 'b'], ['They play. It\'s about mornings on the farm, rope bridges, and someone who made the islands feel like home.', 'b', 1],
            ['?', [['Kiss them.', 70, [['...Okay, that\'s the best review I\'ve ever gotten.', 'b']]], ['Sing along to the chorus.', 60, [['You know the words already?! We\'re a duet now. That\'s permanent.', 'h']]], ['Clap politely.', 0, [['Ha... tough crowd. I\'ll win you over next time.', 'n']]]]]] }
        ] },
      pip: { name: 'Pip', pron: 'she', col: '#c96d8f', bday: [0, 3], home: 'store', work: 'store', nonrom: 1,
        look: { skin: '#f1d4c0', hair: '#ebe6f2', style: 'bun', eye: '#6a6a8a', top: '#c96d8f', top2: '#fff6ee', acc: 'glasses' },
        love: ['tart', 'cookie', 'egg'], like: ['tulip', 'daffodil', 'bread', 'coffee', 'turnip'], hate: ['fiber'],
        sched: [[480, 'in'], [1080, 'store_front'], [1200, 'in']], rainSched: [[480, 'in']],
        intro: 'Welcome, welcome! I\'m Pip, I run the general store. Your grandmother was my dearest friend. She\'d be so happy to see her farm alive again.',
        low: ['Seeds are seasonal, dear. What grows in spring won\'t grow in summer.', 'The shipping bin by your cottage gets emptied every night. Rowan ferries it to the mainland.', 'Your grandmother grew the biggest pumpkins on the isles. Ask anyone.', 'Eat something, dear! A farmer can\'t work on an empty stomach.'],
        mid: ['You remind me of her, you know. Same stubborn smile.', 'If you build a coop, I\'ll sell you the sweetest chickens on the islands.', 'Young people these days. Always making eyes at each other at the fountain.', 'Elio burned the buns again. Don\'t tell him I told you.'],
        high: ['These islands feel younger since you came. Thank you, dear.', 'I knitted you a scarf. It\'s lumpy. Wear it anyway.', 'Whoever wins your heart will be a lucky one.', 'Your grandmother would be so proud.'],
        rain: 'Rain\'s good for the crops and bad for my knees.', seas: ['Spring cleaning! Even the clouds look scrubbed.', 'Summer! Don\'t forget to water twice as often in your heart.', 'Fall harvest! The best time of year to be a farmer.', 'Winter. Put the kettle on.'],
        bdl: 'Oh, you sweet thing! A gift for an old lady? You\'ve made my whole year.',
        g: { love: ['Oh, my favourite! You\'re a treasure.', 'h'], like: ['How lovely, thank you dear.', 'h'], neu: ['Thank you, dear.', 'n'], hate: ['Oh... thank you, dear. How... unusual.', 's'] }, fest: ['', '', '', ''], ev: [] }
    };
    const ROMANCE = Object.keys(NPCS).filter(k => !NPCS[k].nonrom);
    const FEST = [{ n: 'Petal Dance', ask: 'Will you dance with me at the Petal Dance?', bg: 'petals' }, { n: 'Lantern Night', ask: 'Will you send a lantern up with me?', bg: 'lantern' }, { n: 'Harvest Fair', ask: 'Walk the Harvest Fair with me? I\'ll share my caramel apple.', bg: 'fair' }, { n: 'Starfall Night', ask: 'Watch the shooting stars with me tonight?', bg: 'starfall' }];
    const FEST_DAY = 12, SEASON_DAYS = 12;

    /* ---------- letters and goals ---------- */
    const LETTERS = {
      welcome: ['Pip', 'Welcome to Petal Isles, dear!\n\nYour grandmother\'s farm has missed having someone to love it. I left some turnip seeds in your bag.\n\nTill the grass with your HOE, plant the seeds, then WATER them every day with your can. Ship your harvest in the wooden bin by the cottage and you\'ll be paid overnight.\n\nMy store is across the east bridge.\n\n- Pip'],
      juni: ['Juni', 'Hi neighbour!!\n\nThe old bridge to MOON ISLE (south of your farm) has been broken forever. Bring 40 wood, 25 stone and 500g to my workshop and I\'ll fix it overnight!\n\nThere are crystals over there. Shiny ones. For science.\n\n- Juni\n\nP.S. Chop trees with your axe for wood, break rocks with your pickaxe for stone.'],
      elio: ['Elio', 'COME TO THE BAKERY.\n\nFree sample. Also you look like you need a cinnamon bun. Everyone does.\n\n- E'],
      rowan: ['Rowan', 'Cloud fishing is best off the dock behind my boathouse.\n\nCast with your rod, wait for the bite, then keep the fish in the green bar.\n\n- R.'],
      fest0: ['Kai', 'FESTIVAL ALERT!\n\nThe PETAL DANCE is on Spring 12, from 6pm in the plaza. Shops close early.\n\nIf someone likes you enough (4 hearts!), ask them to dance. Just saying.\n\n- Kai'],
      fest1: ['Kai', 'LANTERN NIGHT is on Summer 12, from 6pm in the plaza!\n\nBring someone special to send a lantern up into the clouds.\n\n- Kai'],
      fest2: ['Kai', 'The HARVEST FAIR is on Fall 12, from 6pm in the plaza!\n\nCaramel apples. Elio\'s pies. Romance in the air.\n\n- Kai'],
      fest3: ['Kai', 'STARFALL NIGHT is on Winter 12, from 6pm in the plaza.\n\nThe sky rains shooting stars. Pick someone to wish with.\n\n- Kai'],
      coop: ['Pip', 'Your coop is ready, dear!\n\nBuy chickens at my store. Pet them every day and they\'ll lay bigger eggs.\n\n- Pip'],
      bridge: ['Juni', 'THE MOON BRIDGE IS FIXED!!\n\nIt\'s south of your farm. Moon Isle has crystals, a shrine, and the prettiest view on the islands.\n\nI heard if you offer 5 Moon Crystals at the shrine, something special happens...\n\n- Juni']
    };
    const GOALS = [
      { t: 'Till 6 tiles of soil with the hoe', ok: G => G.st.tilled >= 6 }, { t: 'Plant 6 seeds', ok: G => G.st.planted >= 6 }, { t: 'Water your crops', ok: G => G.st.watered >= 6 },
      { t: 'Meet all 7 villagers', ok: G => Object.keys(NPCS).every(k => G.rel[k].met) }, { t: 'Harvest and ship a crop', ok: G => G.st.shipped >= 1 }, { t: 'Earn 2,000g in total', ok: G => G.st.earned >= 2000 },
      { t: 'Repair the Moon Bridge (Juni)', ok: G => G.moonBridge }, { t: 'Reach 5 hearts with someone', ok: G => ROMANCE.some(k => G.rel[k].pts >= 500) }, { t: 'Build a coop and buy a chicken', ok: G => G.chickens.length > 0 },
      { t: 'Give someone a Petal Charm at 8 hearts', ok: G => !!G.dating }, { t: 'Make a Moon Pendant at the shrine', ok: G => G.st.pendant }, { t: 'Propose at 10 hearts and get married', ok: G => !!G.spouse }
    ];

    /* ---------- state ---------- */
    const MIN_PER_SEC = 2.6, DAY_START = 360, PASS_OUT = 1560;
    const G = { mode: 'title', t: 0, toasts: [], parts: [], fx: [], ghost: null };
    const newRel = () => { const r = {}; Object.keys(NPCS).forEach(k => r[k] = { pts: 0, met: false, talked: false, gifted: false, ev: [], loves: [], festDone: false }); return r; };
    function freshState(look, name) { Object.assign(G, { name: name || 'Greg', look: look || { skin: '#f3cdb0', hair: '#6a4232', style: 'short', eye: '#5a4030', top: '#e8534e', top2: '#f2e6d6', acc: '' },
      day: 1, season: 0, year: 1, min: 450, weather: 'sun', tomorrowW: 'sun', gold: 500, energy: 120, maxE: 120, fast: false, can: 40, canMax: 40,
      inv: new Array(30).fill(null), sel: 0, tiles: {}, obs: {}, forage: [], rel: newRel(), dating: null, spouse: null, chickens: [], coop: false, coopPending: false, moonBridge: false, bridgePending: false,
      mail: ['welcome'], st: { tilled: 0, planted: 0, watered: 0, shipped: 0, earned: 0, pendant: false }, goal: 0, flags: {}, ship: [], sprinklers: [], fest: { done: false }, catPet: false });
      ['hoe', 'can', 'axe', 'pick', 'scythe', 'rod'].forEach((k, i) => G.inv[i] = { id: k, n: 1 }); G.inv[6] = { id: 'turnip_s', n: 15 }; G.inv[7] = { id: 'bread', n: 2 }; }
    freshState();
    const P = { x: 0, y: 0, dir: 0, anim: 0, frame: 0, swing: 0, tool: null, path: null, after: null, moving: false };
    const toast = (t, c, icon) => { G.toasts.push({ t, c: c || '#3a2a3a', age: 0, icon }); if (G.toasts.length > 4) G.toasts.shift(); };
    const heartsOf = id => Math.floor(G.rel[id].pts / 100);
    const tileOfPx = (x, y) => [Math.floor(x / TS), Math.floor(y / TS)];

    /* ---------- inventory ---------- */
    const countOf = id => G.inv.reduce((a, s) => a + (s && s.id === id ? s.n : 0), 0);
    function addItem(id, n) { n = n || 1; const tool = IT[id] && IT[id].t === 'tool'; if (!tool) for (const s of G.inv) if (s && s.id === id) { s.n += n; return true; } const k = G.inv.findIndex(s => !s); if (k < 0) { toast('Your bag is full!', '#c0405a'); return false; } G.inv[k] = { id, n }; return true; }
    function takeItem(id, n) { n = n || 1; if (countOf(id) < n) return false; for (let i = G.inv.length - 1; i >= 0 && n > 0; i--) { const s = G.inv[i]; if (!s || s.id !== id) continue; const k = Math.min(n, s.n); s.n -= k; n -= k; if (s.n <= 0) G.inv[i] = null; } return true; }
    const held = () => G.inv[G.sel];
    const itemName = id => (IT[id] || SPECIAL_BUY[id] || { n: id }).n;
    const giftable = id => { const I = IT[id]; return I && I.t !== 'tool' && I.t !== 'seed' && I.t !== 'place' && I.t !== 'special'; };

    /* ---------- the farm ---------- */
    const tileAt = (x, y) => G.tiles[tI(x, y)];
    const farmable = (x, y) => inM(x, y) && ISL[tI(x, y)] === 0 && TER[tI(x, y)] === 1 && OBG[tI(x, y)] === -1 && !forageAt(x, y) && !G.sprinklers.some(s => s[0] === x && s[1] === y);
    const forageAt = (x, y) => G.forage.find(f => f.x === x && f.y === y);
    const cropStage = t => { const C = CROPS[t.crop.id]; if (t.crop.dead) return -1; if (t.crop.ripe) return 4; return Math.min(3, Math.floor(t.crop.age / C.days * 4)); };
    const isWaterT = (x, y) => ter(x, y) === 3, isSkyT = (x, y) => ter(x, y) === 0;
    const useEnergy = c => { if (G.energy < c) { toast('Too tired... eat something or go to bed.', '#c0405a'); return false; } G.energy = Math.max(0, G.energy - c); return true; };
    function useTool(x, y) { const s = held(); if (!s) return false; const id = s.id, I = IT[id] || {}, t = tileAt(x, y), o = OBG[tI(x, y)] >= 0 ? OB[OBG[tI(x, y)]] : null;
      if (id === 'hoe') { if (o && (o.k === 'weed' || o.k === 'pebble' || o.k === 'twig')) return hitObject(o, 'hoe'); if (t && t.till) { if (t.crop) return false; return false; } if (!farmable(x, y)) { if (ISL[tI(x, y)] !== 0 && isLand(x, y)) toast('You can only farm on your own island.'); return false; } if (!useEnergy(2)) return false; G.tiles[tI(x, y)] = { till: 1, wet: G.weather !== 'sun' ? 1 : 0 }; G.st.tilled++; burst(x, y, 'dirt', 6); sfx(120, 0.08, 0.06, 'triangle'); return true; }
      if (id === 'can') { if (isWaterT(x, y) || (o && o.k === 'well')) { G.can = G.canMax; burst(x, y, 'splash', 10); sfx(500, 0.15, 0.04, 'sine'); toast('Watering can refilled.'); return true; } if (!t || !t.till) return false; if (G.can <= 0) { toast('The can is empty. Refill at a pond or the well.', '#c0405a'); return false; } if (!useEnergy(1)) return false; G.can--; if (!t.wet) { t.wet = 1; G.st.watered++; } burst(x, y, 'splash', 7); sfx(700 + Math.random() * 200, 0.07, 0.03, 'sine'); return true; }
      if (id === 'axe' || id === 'pick' || id === 'scythe') { if (o) return hitObject(o, id); if (t && t.crop) { if (t.crop.ripe) return harvest(x, y); if (t.crop.dead || id === 'scythe') { if (t.crop.dead) { delete t.crop; burst(x, y, 'leaf', 6); return true; } } } if (id === 'pick' && t && t.till && !t.crop) { delete G.tiles[tI(x, y)]; burst(x, y, 'dirt', 5); return true; } return false; }
      if (I.t === 'seed') { if (!t || !t.till) { toast('Till the soil with your hoe first.'); return false; } if (t.crop) return false; const C = CROPS[I.crop]; if (C.s !== G.season) { toast(C.n + ' only grows in ' + SEASN(C.s) + '.', '#c0405a'); return false; } t.crop = { id: I.crop, age: 0, ripe: false }; takeItem(id); G.st.planted++; burst(x, y, 'dirt', 4); sfx(300, 0.06, 0.04, 'triangle'); return true; }
      if (id === 'sprinkler') { if (!farmable(x, y) || (t && t.crop)) { toast('Place it on an empty farm tile.'); return false; } if (t) delete G.tiles[tI(x, y)]; G.sprinklers.push([x, y]); takeItem('sprinkler'); burst(x, y, 'splash', 8); toast('Sprinkler placed. It waters the 8 tiles around it each morning.'); return true; }
      if (id === 'rod') { if (isWaterT(x, y) || isSkyT(x, y)) return startFishing(x, y); return false; }
      return false; }
    function harvest(x, y) { const t = tileAt(x, y), C = CROPS[t.crop.id]; if (!addItem(t.crop.id, 1)) return false; if (C.regrow) { t.crop.ripe = false; t.crop.age = C.days - C.regrow; t.crop.harv = 1; } else delete t.crop; burst(x, y, 'spark', 10); popItem(x, y, t.crop ? t.crop.id : Object.keys(CROPS).find(k => CROPS[k] === C)); sfx(880, 0.08, 0.05, 'triangle'); setTimeout(() => sfx(1180, 0.1, 0.04, 'triangle'), 70); return true; }
    function hitObject(o, tool) { const k = o.k, need = { tree: 'axe', stump: 'axe', twig: 'axe', rock: 'pick', pebble: 'pick', crystal: 'pick', weed: 'any' }[k]; const os = G.obs[o.id] || (G.obs[o.id] = {});
      if (!need) return false; if (need !== 'any' && need !== tool && !(k === 'twig' && tool === 'scythe') && !(tool === 'hoe' && (k === 'weed' || k === 'pebble' || k === 'twig'))) { toast('Use your ' + (need === 'axe' ? 'axe' : 'pickaxe') + ' on that.'); return false; }
      if (!useEnergy(k === 'weed' ? 1 : 2)) return false; o.shake = 0.25; sfx(k === 'tree' || k === 'stump' ? 160 : 240, 0.07, 0.06, 'square');
      if (k === 'tree' && !os.stump) { os.hp = (os.hp == null ? o.hp : os.hp) - 1; burst(o.x, o.y - 1, 'leaf', 6); if (os.hp <= 0) { os.stump = 1; os.hp = 3; os.regrow = 8; addItem('wood', 6 + Math.floor(Math.random() * 4)); popItem(o.x, o.y, 'wood'); burst(o.x, o.y - 1, 'leaf', 20); sfx(90, 0.3, 0.07, 'triangle'); } return true; }
      if (k === 'tree' && os.stump) { os.hp--; if (os.hp <= 0) { os.gone = 1; os.stump = 0; o.gone = true; os.regrow = 8; addItem('wood', 3); popItem(o.x, o.y, 'wood'); indexObjects(G); } return true; }
      os.hp = (os.hp == null ? (o.hp || 1) : os.hp) - 1; burst(o.x, o.y, k === 'crystal' ? 'crystal' : k === 'weed' ? 'leaf' : 'rock', 6); if (os.hp > 0) return true;
      o.gone = true; os.gone = 1; indexObjects(G);
      if (k === 'weed') { if (Math.random() < 0.7) addItem('fiber', 1); popItem(o.x, o.y, 'fiber'); }
      else if (k === 'twig') { addItem('wood', 2); popItem(o.x, o.y, 'wood'); }
      else if (k === 'pebble') { addItem('stone', 2); popItem(o.x, o.y, 'stone'); }
      else if (k === 'rock') { os.regrow = 6; addItem('stone', 4 + Math.floor(Math.random() * 3)); popItem(o.x, o.y, 'stone'); if (Math.random() < 0.3) { addItem('ore', 1); toast('Found Copper Ore!', '#b85a2a', 'ore'); } if (Math.random() < 0.08) { addItem('quartz', 1); toast('Found Sky Quartz!', '#3a8ab8', 'quartz'); } }
      else if (k === 'crystal') { os.regrow = 3; const n = 1 + (Math.random() < 0.4 ? 1 : 0); addItem('moonc', n); popItem(o.x, o.y, 'moonc'); toast('Moon Crystal ×' + n, '#7a5ad8', 'moonc'); sfx(1320, 0.2, 0.04, 'sine'); }
      return true; }

    /* ---------- fishing ---------- */
    function startFishing(x, y) { if (!useEnergy(3)) return false; const where = isWaterT(x, y) ? (ISL[tI(P.x / TS | 0, P.y / TS | 0)] === 3 || Math.hypot(x - 13, y - 76) < 4 ? 'moon' : 'pond') : 'cloud';
      G.fishing = { ph: 'cast', t: 0, x: x * TS + 8, y: y * TS + 8, where, wait: 1.2 + Math.random() * 3.2, bar: 0.25, bv: 0, f: 0.5, fv: 0, ft: 0.5, prog: 0.32, fish: null }; G.mode = 'fish'; sfx(400, 0.15, 0.04, 'triangle'); return true; }
    function rollFish(where) { const night = G.min >= 1140 || G.min < 360, rain = G.weather === 'rain', dock = ter(P.x / TS | 0, P.y / TS | 0) === 7; const pool = [];
      for (const k in FISH) { const F = FISH[k]; if (F.w !== where) continue; if (F.seas && F.seas.indexOf(G.season) < 0) continue; if (F.night && !night) continue; if (F.rain && !rain) continue; let w = F.rare ? 0.12 : F.night || F.rain ? 0.6 : 1; if (dock && F.rare) w *= 2.5; pool.push([k, w]); }
      if (!pool.length) pool.push(['cloudfin', 1]); let r = Math.random() * pool.reduce((a, b) => a + b[1], 0); for (const [k, w] of pool) { r -= w; if (r <= 0) return k; } return pool[0][0]; }
    function stepFishing(dt, hold) { const F = G.fishing; F.t += dt;
      if (F.ph === 'cast' && F.t > 0.5) { F.ph = 'wait'; F.t = 0; }
      else if (F.ph === 'wait' && F.t > F.wait) { F.ph = 'bite'; F.t = 0; F.fish = rollFish(F.where); sfx(880, 0.05, 0.06, 'square'); setTimeout(() => sfx(880, 0.05, 0.06, 'square'), 90); }
      else if (F.ph === 'bite' && F.t > 1.0) { F.ph = 'miss'; F.t = 0; }
      else if (F.ph === 'reel') { const D = FISH[F.fish].diff; F.ft += 0; if (Math.random() < dt * (0.8 + D * 2.2)) F.ft = clampN(F.f + (Math.random() - 0.5) * (0.5 + D * 0.9), 0, 1); F.fv += (F.ft - F.f) * dt * (5 + D * 9); F.fv *= Math.pow(0.08, dt); F.f = clampN(F.f + F.fv * dt * 3, 0, 1);
        const bh = 0.34 - D * 0.12; F.bh = bh; F.bv += (hold ? 2.2 : -1.6) * dt; F.bv = clampN(F.bv, -1.4, 1.4); F.bar += F.bv * dt; if (F.bar < 0) { F.bar = 0; F.bv = Math.abs(F.bv) * 0.35; } if (F.bar > 1 - bh) { F.bar = 1 - bh; F.bv = -Math.abs(F.bv) * 0.2; }
        const inZone = F.f >= F.bar - 0.02 && F.f <= F.bar + bh + 0.02; F.zone = inZone; F.prog += (inZone ? 0.36 : -0.26 - D * 0.08) * dt; if (Math.random() < dt * 8 && inZone) sfx(1200 + F.prog * 600, 0.02, 0.015, 'sine');
        if (F.prog >= 1) { F.ph = 'got'; F.t = 0; addItem(F.fish, 1); toast('Caught a ' + FISH[F.fish].n + '!', '#2f6a9a', F.fish); sfx(660, 0.1, 0.05, 'triangle'); setTimeout(() => sfx(990, 0.15, 0.05, 'triangle'), 90); setTimeout(() => sfx(1320, 0.2, 0.05, 'triangle'), 180); }
        else if (F.prog <= 0) { F.ph = 'lost'; F.t = 0; toast('It got away...', '#7a5a7a'); } }
      else if ((F.ph === 'got' || F.ph === 'lost' || F.ph === 'miss') && F.t > 0.9) { if (F.ph === 'miss') toast('Too slow, it got away.', '#7a5a7a'); G.fishing = null; G.mode = 'play'; } }
    function fishTap() { const F = G.fishing; if (!F) return; if (F.ph === 'wait') { F.ph = 'miss'; F.t = 0.5; } else if (F.ph === 'bite') { F.ph = 'reel'; F.t = 0; sfx(300, 0.1, 0.05, 'triangle'); } }

    /* ---------- forage ---------- */
    function spawnForage() { G.forage = G.forage.filter(f => f.id === 'egg' || f.id === 'begg'); const R = Math.random, opts = FORAGE[G.season];
      const tryPlace = (x0, y0, x1, y1, id, isl) => { for (let k = 0; k < 40; k++) { const x = x0 + Math.floor(R() * (x1 - x0)), y = y0 + Math.floor(R() * (y1 - y0)); if (!inM(x, y) || TER[tI(x, y)] !== 1 || OBG[tI(x, y)] !== -1 || ISL[tI(x, y)] !== isl || forageAt(x, y) || G.tiles[tI(x, y)]) continue; G.forage.push({ id, x, y }); return; } };
      for (let i = 0; i < 7; i++) tryPlace(8, 9, 48, 29, opts[i % 2], 1); for (let i = 0; i < 2; i++) tryPlace(6, 38, 46, 62, opts[i % 2], 0); for (let i = 0; i < 2; i++) tryPlace(52, 28, 95, 62, opts[i % 2], 2); if (G.moonBridge) for (let i = 0; i < 3; i++) tryPlace(6, 68, 28, 84, 'moonbloom', 3); }
    function pickForage(f) { if (!addItem(f.id, 1)) return false; G.forage.splice(G.forage.indexOf(f), 1); popItem(f.x, f.y, f.id); burst(f.x, f.y, 'spark', 6); sfx(990, 0.06, 0.04, 'triangle'); return true; }

    /* ---------- villagers on the move ---------- */
    const NPCST = {}; Object.keys(NPCS).forEach(k => NPCST[k] = { id: k, x: 0, y: 0, dir: 0, anim: 0, inside: NPCS[k].home, path: null, goal: null, stop: 0 });
    const FEST_SPOTS = { wren: [70, 48, 0], elio: [74, 43, 1], juni: [77, 47, 2], rowan: [67, 47, 3], marisol: [75, 50, 1], kai: [72, 44, 0], pip: [69, 44, 3] };
    function bfs(sx, sy, tx, ty) { if (sx === tx && sy === ty) return []; const prev = new Int32Array(MW * MH).fill(-1), q = [tI(sx, sy)]; prev[q[0]] = q[0]; const tgt = tI(tx, ty); let h = 0;
      while (h < q.length) { const c = q[h++]; if (c === tgt) break; const x = c % MW, y = (c / MW) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!inM(nx, ny)) continue; const n = tI(nx, ny); if (prev[n] >= 0) continue; if (n !== tgt && solidAt(nx, ny)) continue; prev[n] = c; q.push(n); } }
      if (prev[tgt] < 0) return null; const out = []; let c = tgt; while (c !== tI(sx, sy)) { out.push([c % MW, (c / MW) | 0]); c = prev[c]; } return out.reverse(); }
    function schedFor(id) { const N = NPCS[id]; if (G.spouse === id) return [[360, 'farm_porch'], [540, 'farm_field'], [900, 'farm_porch'], [1080, 'farm_field'], [1260, 'in:cottage']]; if (G.day === FEST_DAY && G.min >= 1080 && G.min < 1440) return [[0, 'fest']]; return (G.weather !== 'sun' && N.rainSched) ? N.rainSched : N.sched; }
    function wantNow(id) { const sch = schedFor(id); let e = sch[0]; for (const s of sch) if (G.min >= s[0]) e = s; let spot = e[1]; if (spot.indexOf('|') > 0) spot = G.moonBridge ? spot.split('|')[0] : spot.split('|')[1]; return spot; }
    function npcTarget(id, spot) { const N = NPCS[id]; if (spot === 'fest') return { x: FEST_SPOTS[id][0], y: FEST_SPOTS[id][1], dir: FEST_SPOTS[id][2] }; if (spot === 'in' || spot.startsWith('in:')) { const b = spot.startsWith('in:') ? spot.slice(3) : N.home; const B = BLD[b]; return { x: B.x + B.door, y: B.y + B.h, inside: b, dir: 1 }; } const S = SPOTS[spot]; return { x: S[0], y: S[1], dir: S[2] }; }
    function placeNPCsMorning() { for (const id in NPCST) { const n = NPCST[id], spot = wantNow(id), t = npcTarget(id, spot); n.x = t.x * TS + 8; n.y = t.y * TS + 12; n.dir = t.dir; n.inside = t.inside || null; n.path = null; n.goal = spot; } }
    function stepNPCs(dt) { for (const id in NPCST) { const n = NPCST[id], spot = wantNow(id); if (n.stop > 0) { n.stop -= dt; continue; }
        if (n.goal !== spot) { n.goal = spot; const t = npcTarget(id, spot); n.tgt = t; if (n.inside) { const B = BLD[n.inside]; n.x = (B.x + B.door) * TS + 8; n.y = (B.y + B.h) * TS + 12; n.inside = null; } const from = tileOfPx(n.x, n.y); n.path = bfs(from[0], from[1], t.x, t.y); if (!n.path) { n.x = t.x * TS + 8; n.y = t.y * TS + 12; n.path = []; } }
        if (n.path && n.path.length) { const [tx, ty] = n.path[0], gx = tx * TS + 8, gy = ty * TS + 12, dx = gx - n.x, dy = gy - n.y, d = Math.hypot(dx, dy), sp = 42 * dt; if (d <= sp) { n.x = gx; n.y = gy; n.path.shift(); } else { n.x += dx / d * sp; n.y += dy / d * sp; } n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : (dy > 0 ? 0 : 1); n.anim += dt * 7; }
        else if (n.path) { n.path = null; n.anim = 0; if (n.tgt) { n.dir = n.tgt.dir; if (n.tgt.inside) n.inside = n.tgt.inside; } } } }
    const npcNear = (x, y, r) => { let best = null, bd = r; for (const id in NPCST) { const n = NPCST[id]; if (n.inside) continue; const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = id; } } return best; };

    /* ---------- talking, gifts and romance ---------- */
    function addPts(id, v) { const r = G.rel[id], cap = (G.spouse === id || G.dating === id) ? 1100 : NPCS[id].nonrom ? 1000 : 800; const before = heartsOf(id); r.pts = clampN(r.pts + v, 0, Math.max(cap, r.pts)); const after = heartsOf(id); if (after > before) { toast(NPCS[id].name + ' ♥ ' + after + (after >= 8 && !G.dating && !G.spouse && !NPCS[id].nonrom && after === 8 ? '  (a Petal Charm might work now...)' : ''), NPCS[id].col); sfx(880, 0.1, 0.04, 'triangle'); setTimeout(() => sfx(1320, 0.14, 0.04, 'triangle'), 90); } }
    const fill = s => s.replace(/\{name\}/g, G.name);
    function dlg(id, lines, extra) { G.dlg = Object.assign({ npc: id, lines: lines.map(l => typeof l === 'string' ? { t: fill(l), e: 'n' } : { t: fill(l[0]), e: l[1] || 'n', narr: l[2] }), i: 0, ch: 0, choices: null, after: null }, extra || {}); G.mode = 'talk'; }
    function lineFor(id) { const N = NPCS[id], r = G.rel[id], h = heartsOf(id), R = Math.random();
      if (G.spouse === id) return [pickR(N.married), 'h']; if (isBday(id) && !G.rel[id].gifted) return ['It\'s my birthday today! ...Not that I\'m hinting. I\'m hinting.', 'h'];
      if (G.dating === id && R < 0.6) return [pickR(N.dating), 'b']; if (G.weather !== 'sun' && R < 0.3 && N.rain) return [N.rain, 'n']; if (R < 0.2 && N.seas) return [N.seas[G.season], 'h'];
      const pool = h >= 6 && N.high ? N.high : h >= 3 && N.mid ? N.mid : N.low; return [pickR(pool), h >= 6 ? 'b' : h >= 3 ? 'h' : 'n']; }
    const isBday = id => NPCS[id].bday && NPCS[id].bday[0] === G.season && NPCS[id].bday[1] === G.day;
    function talkTo(id, viaDoor) { const N = NPCS[id], r = G.rel[id], n = NPCST[id]; if (!viaDoor) { const dx = P.x - n.x, dy = P.y - n.y; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : (dy > 0 ? 0 : 1); n.stop = 3; }
      if (!r.met) { r.met = true; r.talked = true; addPts(id, 20); dlg(id, [[N.intro, 'h']], { after: () => giftMenu(id) }); return; }
      // a heart event, if one is ready
      const ev = (N.ev || []).find(e => heartsOf(id) >= e.h && r.ev.indexOf(e.h) < 0); if (ev && !G.flags.evToday) { G.flags.evToday = 1; r.ev.push(ev.h); playScene(id, ev); return; }
      if (G.day === FEST_DAY && G.min >= 1080 && G.min < 1440 && !NPCS[id].nonrom) { festTalk(id); return; }
      const first = !r.talked; if (first) { r.talked = true; addPts(id, G.spouse === id || G.dating === id ? 25 : 20); }
      const [t, e] = lineFor(id); dlg(id, [[t, e]], { after: () => giftMenu(id) }); }
    function giftMenu(id) { const r = G.rel[id], s = held(), N = NPCS[id], opts = [];
      if (s && s.id === 'charm' && !N.nonrom && !G.dating && !G.spouse) opts.push(['Give the Petal Charm', () => giveCharm(id)]);
      else if (s && s.id === 'pendant' && !N.nonrom && !G.spouse) opts.push(['Propose with the Moon Pendant', () => propose(id)]);
      else if (s && giftable(s.id) && !r.gifted) opts.push(['Give ' + itemName(s.id), () => giveGift(id, s.id)]);
      if (!opts.length) { G.dlg = null; G.mode = 'play'; return; } opts.push(['Goodbye', () => { G.dlg = null; G.mode = 'play'; }]);
      G.dlg = { npc: id, lines: [{ t: s && s.id === 'charm' ? 'Your heart is pounding...' : s && s.id === 'pendant' ? 'The pendant feels warm in your hand.' : 'Give ' + N.name + ' a gift?', e: 'n', narr: 1 }], i: 0, ch: 99, choices: opts.map(o => ({ label: o[0], fn: o[1] })) }; G.mode = 'talk'; }
    function taste(id, item) { const N = NPCS[id], I = IT[item] || {}; const has = l => l.indexOf(item) >= 0 || (I.t === 'fish' && l.indexOf('#fish') >= 0); return has(N.love) ? 'love' : has(N.hate) ? 'hate' : has(N.like) ? 'like' : 'neu'; }
    function giveGift(id, item) { const r = G.rel[id], tz = taste(id, item), N = NPCS[id]; takeItem(item); r.gifted = true; let v = { love: 80, like: 45, neu: 20, hate: -40 }[tz]; if (isBday(id)) v *= 3;
      if (tz === 'love' && r.loves.indexOf(item) < 0) r.loves.push(item); addPts(id, v); const [t, e] = isBday(id) && tz !== 'hate' ? [N.bdl, 'b'] : N.g[tz]; dlg(id, [[t, e]]); hearts(NPCST[id], tz === 'hate' ? 0 : tz === 'love' ? 6 : 3); sfx(tz === 'hate' ? 200 : 990, 0.12, 0.04, 'triangle'); }
    function giveCharm(id) { if (G.rel[id].pts < 800) { dlg(id, [['Oh! I... I\'m flattered. But I don\'t think I\'m ready for this yet. Let\'s keep getting to know each other?', 's']]); return; } takeItem('charm'); G.dating = id; addPts(id, 60); playScene(id, { t: 'A Petal Charm', bg: 'petals', s: [['You hold out the Petal Charm. ' + NPCS[id].name + ' goes very still.', 'o', 1], [NPCS[id].charm, 'b'], ['You and ' + NPCS[id].name + ' are now dating!', 'h', 1]] }, true); }
    function propose(id) { if (G.dating !== id) { dlg(id, [['A Moon Pendant?! That\'s... a lot. Maybe we should date first?', 'o']]); return; } if (G.rel[id].pts < 1000) { dlg(id, [['It\'s beautiful... but let\'s give it a little more time. I want to be sure. For both of us.', 'b']]); return; }
      takeItem('pendant'); playScene(id, { t: 'The Proposal', bg: 'night', s: [['You kneel and hold out the Moon Pendant. It glows softly.', 'o', 1], [NPCS[id].propose, 'b'], ['#bg', 'sunset'], ['A few days later, everyone gathers on Moon Isle at sunset.', 'h', 1], ['Pip dabs her eyes. Kai plays a song. The clouds turn gold.', 'h', 1], ['#bg', 'petals'], [NPCS[id].vow, 'b'], ['You and ' + NPCS[id].name + ' are married! They\'ll move into your cottage tomorrow.', 'h', 1]], wed: 1 }, true); G.spouse = id; G.dating = null; }
    function festTalk(id) { const r = G.rel[id], N = NPCS[id], F = FEST[G.season];
      if (G.fest.done) { dlg(id, [[pickR(['Isn\'t the plaza beautiful tonight?', 'I love festival nights. Everyone looks so happy.', 'Did you try Elio\'s treats? Dangerous.']), 'h']]); return; }
      if (r.pts < 400 && G.dating !== id && G.spouse !== id) { dlg(id, [['Happy ' + F.n + '! Enjoy the festival!', 'h']]); return; }
      dlg(id, [['Happy ' + F.n + '!', 'h'], [F.ask, 'b']], { after: () => { G.dlg = { npc: id, lines: [{ t: F.ask, e: 'b' }], i: 0, ch: 99, choices: [{ label: 'Yes!', fn: () => { G.fest.done = true; addPts(id, 100); playScene(id, { t: F.n, bg: F.bg, s: [[['The plaza glows with petals and music. ' + N.name + ' takes your hand.', 'Lanterns lift off from the plaza, one by one, drifting up into the clouds.', 'Warm lights, sweet smells, and the whole village laughing together.', 'The sky begins to rain stars. ' + N.name + ' leans against you.'][G.season], 'h', 1], [N.fest[G.season], 'b']] }, true); } }, { label: 'Maybe later', fn: () => { G.dlg = null; G.mode = 'play'; } }] }; G.mode = 'talk'; } }); }
    function playScene(id, ev, special) { const steps = ev.s.map(s => s); G.scene = { npc: id, ev, steps, i: 0, ch: 0, bg: ev.bg, tint: ev.tint, t: 0, special, choice: null, gain: 0 }; G.mode = 'scene'; sfx(660, 0.2, 0.03, 'sine'); }
    function sceneAdvance() { const S = G.scene; let cur = S.steps[S.i]; if (!cur) return; if (cur[0] === '?') return; const full = fill(cur[0]).length; if (S.ch < full) { S.ch = full; return; } S.i++; S.ch = 0; while (S.steps[S.i] && S.steps[S.i][0] === '#bg') { S.bg = S.steps[S.i][1]; S.i++; } if (S.i >= S.steps.length) endScene(); }
    function sceneChoose(k) { const S = G.scene, cur = S.steps[S.i], c = cur[1][k]; addPts(S.npc, c[1]); S.gain += c[1]; S.steps.splice(S.i, 1, ...c[2].map(f => f)); S.ch = 0; if (c[1] > 0) hearts(null, 4); }
    function endScene() { const S = G.scene; G.scene = null; G.mode = 'play'; if (G.afterScene) { const a = G.afterScene; G.afterScene = null; a(); } if (S.ev.wed) { burst(P.x / TS | 0, P.y / TS | 0, 'heart', 20); } if (S.gain) toast(NPCS[S.npc].name + (S.gain > 0 ? ' ♥ +' : ' ') + S.gain, NPCS[S.npc].col); }

    /* ---------- particles ---------- */
    function burst(tx, ty, kind, n) { const x = tx * TS + 8, y = ty * TS + 8; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 20 + Math.random() * 50; G.parts.push({ k: kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (kind === 'heart' ? 30 : 20), t: 0, T: kind === 'heart' ? 1.4 : 0.6 + Math.random() * 0.3 }); } }
    function hearts(n, k) { const x = n ? n.x : P.x, y = n ? n.y - 26 : P.y - 26; for (let i = 0; i < k; i++) G.parts.push({ k: 'heart', x: x + (Math.random() - 0.5) * 14, y, vx: (Math.random() - 0.5) * 16, vy: -22 - Math.random() * 18, t: -i * 0.12, T: 1.4 }); }
    function popItem(tx, ty, id) { G.parts.push({ k: 'item', id, x: tx * TS + 8, y: ty * TS + 4, vx: 0, vy: -50, t: 0, T: 0.8 }); }

    /* ---------- the day ---------- */
    const DAYN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dayName = () => DAYN[(G.day - 1) % 7];
    function rollWeather() { const r = Math.random(); if (G.day === FEST_DAY - 1) return 'sun'; return G.season === 3 ? (r < 0.3 ? 'snow' : 'sun') : r < [0.25, 0.15, 0.25][G.season] ? 'rain' : 'sun'; }
    function endDay(passedOut) { const sum = []; let tot = 0; for (const s of G.ship) { const I = IT[s.id], v = (I.p || 0) * s.n; tot += v; sum.push([s.id, s.n, v]); } G.gold += tot; G.st.earned += tot; G.st.shipped += G.ship.reduce((a, s) => a + s.n, 0); G.ship = [];
      // crops grow overnight
      const wasSeason = G.season; for (const k in G.tiles) { const t = G.tiles[k]; if (!t.crop || t.crop.dead) continue; if (t.wet) { t.crop.age++; if (t.crop.age >= CROPS[t.crop.id].days) t.crop.ripe = true; } }
      // calendar
      G.day++; let newSeason = false; if (G.day > SEASON_DAYS) { G.day = 1; G.season = (G.season + 1) % 4; if (G.season === 0) G.year++; newSeason = true; }
      if (newSeason) for (const k in G.tiles) { const t = G.tiles[k]; if (t.crop && CROPS[t.crop.id].s !== G.season) t.crop.dead = true; }
      G.weather = G.tomorrowW; G.tomorrowW = rollWeather(); for (const k in G.tiles) G.tiles[k].wet = G.weather !== 'sun' ? 1 : 0;
      for (const [sx, sy] of G.sprinklers) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const t = tileAt(sx + i, sy + j); if (t) t.wet = 1; }
      // the world resets a little
      for (const o of OB) { const s = G.obs[o.id]; if (!s) continue; if (s.regrow != null && (s.gone || s.stump)) { s.regrow--; if (s.regrow <= 0) { s.gone = 0; s.stump = 0; s.hp = null; s.regrow = null; o.gone = false; } } }
      if (G.coopPending) { G.coopPending = false; G.coop = true; G.mail.push('coop'); }
      if (G.bridgePending) { G.bridgePending = false; G.moonBridge = true; G.mail.push('bridge'); genMap(G); }
      indexObjects(G); spawnForage();
      for (const c of G.chickens) { const big = c.pet && c.love >= 3 && Math.random() < 0.5; for (let k = 0; k < 20; k++) { const x = BLD.coop.x + Math.floor(Math.random() * 7) - 1, y = BLD.coop.y + BLD.coop.h + Math.floor(Math.random() * 3); if (inM(x, y) && !solidAt(x, y) && !forageAt(x, y) && !G.tiles[tI(x, y)]) { G.forage.push({ id: big ? 'begg' : 'egg', x, y }); break; } } c.pet = false; }
      for (const id in G.rel) { const r = G.rel[id]; r.talked = false; r.gifted = false; } G.flags.evToday = 0; G.fest = { done: false }; G.catPet = false; G.fast = false;
      const y1 = G.year === 1 && G.season === 0; if (y1 && G.day === 2) G.mail.push('juni'); if (y1 && G.day === 3) G.mail.push('elio'); if (y1 && G.day === 5) G.mail.push('rowan'); if (G.day === FEST_DAY - 2) G.mail.push('fest' + G.season);
      G.min = DAY_START; G.energy = passedOut ? Math.round(G.maxE * 0.5) : G.maxE; G.can = G.canMax; G.flags.morning = 1;
      P.x = (BLD.cottage.x + BLD.cottage.door) * TS + 8; P.y = (BLD.cottage.y + BLD.cottage.h) * TS + 12; P.dir = 0; P.path = null; placeNPCsMorning(); save();
      G.summary = { items: sum, total: tot, passedOut, t: 0 }; G.mode = 'dayend'; }
    function morning() { // the spouse says good morning
      if (G.spouse) { const id = G.spouse, r = Math.random(); let line = pickR(NPCS[id].married), extra = null; if (r < 0.3) { let n = 0; for (const k in G.tiles) if (G.tiles[k].crop && !G.tiles[k].wet) { G.tiles[k].wet = 1; n++; } if (n) line = 'Morning! I watered all the crops for you. Go do something fun.'; } else if (r < 0.55) { extra = pickR(['bread', 'tart', 'coffee', 'cookie']); addItem(extra, 1); line = 'Good morning! I made you breakfast. Eat it while it\'s warm.'; } dlg(id, [[line, 'h']]); } }

    /* ---------- save ---------- */
    function save() { try { const o = { v: 1, name: G.name, look: G.look, day: G.day, season: G.season, year: G.year, weather: G.weather, tomorrowW: G.tomorrowW, gold: G.gold, energy: G.energy, inv: G.inv, sel: G.sel, tiles: G.tiles, obs: G.obs, forage: G.forage, rel: G.rel, dating: G.dating, spouse: G.spouse, chickens: G.chickens, coop: G.coop, coopPending: G.coopPending, moonBridge: G.moonBridge, bridgePending: G.bridgePending, mail: G.mail, st: G.st, goal: G.goal, sprinklers: G.sprinklers, canMax: G.canMax };
        localStorage.setItem(SAVE_K, JSON.stringify(o)); } catch (_) {} }
    const hasSave = () => { try { return !!localStorage.getItem(SAVE_K); } catch (_) { return false; } };
    function load() { try { const o = JSON.parse(localStorage.getItem(SAVE_K) || 'null'); if (!o || o.v !== 1) return false; freshState(o.look, o.name); Object.assign(G, o); G.min = DAY_START; G.ship = []; G.fest = { done: false }; G.flags = {}; G.can = G.canMax || 40;
        Object.keys(NPCS).forEach(k => { if (!G.rel[k]) G.rel[k] = newRel()[k]; }); genMap(G); placeObjects(); for (const o2 of OB) { const s = G.obs[o2.id]; if (s && s.gone) o2.gone = true; } indexObjects(G);
        P.x = (BLD.cottage.x + BLD.cottage.door) * TS + 8; P.y = (BLD.cottage.y + BLD.cottage.h) * TS + 12; P.dir = 0; placeNPCsMorning(); return true; } catch (e) { return false; } }
    function newGame(look, name) { freshState(look, name); genMap(G); placeObjects(); indexObjects(G); spawnForage(); P.x = (BLD.cottage.x + BLD.cottage.door) * TS + 8; P.y = (BLD.cottage.y + BLD.cottage.h) * TS + 12; P.dir = 0; placeNPCsMorning(); NPCST.rowan.x = (BLD.cottage.x + BLD.cottage.door + 2) * TS + 8; NPCST.rowan.y = P.y + 4; save(); }

    /* ---------- drawing the world into a small pixel canvas ---------- */
    let LC = null, LX = null, LW = 0, LH = 0, PSZ = 2, VX = 0, VY = 0;
    const CAM = { x: 0, y: 0 };
    function geomR(g) { PSZ = g.W >= 560 ? 2.5 : g.W < 330 ? 1.5 : 2; LW = Math.ceil(g.W / PSZ); LH = Math.ceil(g.H / PSZ); if (!LC || LC.width !== LW || LC.height !== LH) { LC = mkC(LW, LH); LX = LC.getContext('2d'); } }
    const LIGHTSPR = (() => { const c = mkC(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })();
    const GLOW = {}; const glow = col => { if (GLOW[col]) return GLOW[col]; const c = mkC(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (GLOW[col] = c); };
    const SHADOW = {}; const shadow = w => SHADOW[w] || (SHADOW[w] = spr('sh' + w, w, Math.max(3, Math.round(w * 0.35)), P => P.ell(w / 2, Math.max(3, Math.round(w * 0.35)) / 2, w / 2, Math.max(3, Math.round(w * 0.35)) / 2, '#3a2a5a66')));
    const heartSpr = () => spr('heart', 7, 6, P => { ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'].forEach((r, j) => [...r].forEach((c, i) => c === 'x' && P.px(i, j, j < 2 && i < 3 ? '#ffc4dc' : '#ff6a9a'))); });
    const catSprite = (f, sleep) => spr('cat' + f + sleep, 16, 14, P => { if (sleep) { P.ell(8, 10, 6.5, 3.5, '#fff1de'); P.ell(4, 9, 3, 2.6, '#fff1de'); P.px(2, 7, '#f0a060'); P.px(4, 7, '#f0a060'); P.ell(10, 10, 2.5, 2, '#f0a060'); P.rect(3, 9, 2, 1, '#4a3346'); } else { P.ell(9, 9, 5, 3.4, '#fff1de'); P.ell(10, 9, 2, 2, '#f0a060'); P.ell(4, 6, 3.4, 3.2, '#fff1de'); P.px(2, 3, '#fff1de'); P.px(6, 3, '#fff1de'); P.px(2, 2, '#f0a060'); P.px(6, 2, '#f0a060'); P.px(3, 6, '#2a2030'); P.px(5, 6, '#2a2030'); P.px(4, 7, '#ff9ab0'); [[6, 12], [11, 12]].forEach(([x, y]) => P.rect(x + (f ? 1 : 0), y, 2, 2, '#fff1de')); P.line(14, 8, 15, 4 - f, '#f0a060'); } P.outline(); });
    const chickSprite = (f, c) => spr('chick' + f + c, 14, 13, P => { P.ell(7, 8, 5, 3.6, c); P.ell(10, 4.5, 2.8, 2.8, c); P.px(13, 5, '#ffb030'); P.px(11, 4, '#2a2030'); P.rect(9, 1, 2, 2, '#ff4a4a'); P.ell(5, 7.5, 2.5, 1.6, mix(c, '#000', 0.12)); P.rect(5 + f, 11, 1, 2, '#ffb030'); P.rect(8 - f, 11, 1, 2, '#ffb030'); P.outline(); });
    const sprinkSpr = () => spr('sprk', 12, 12, P => { P.rect(4, 6, 4, 5, '#9aa0b4'); P.rect(5, 2, 2, 4, '#c8ccd8'); P.rect(2, 2, 8, 2, '#6fb2e8'); P.outline(); });
    let skyCache = { k: -1, g: null };
    function drawSky(x, t) { const k = Math.floor(G.min / 5) + (G.weather !== 'sun' ? 1000 : 0); if (skyCache.k !== k || skyCache.h !== LH) { let [a, b] = skyCols(G.min); if (G.weather !== 'sun') { a = mix(a, '#8a90a8', 0.45); b = mix(b, '#b8bccc', 0.45); } const gr = x.createLinearGradient(0, 0, 0, LH); gr.addColorStop(0, a); gr.addColorStop(1, b); skyCache = { k, g: gr, h: LH, a, b }; }
      x.fillStyle = skyCache.g; x.fillRect(0, 0, LW, LH); const dk = darkness(G.min);
      if (dk > 0.1 && G.weather === 'sun') { for (const [sx, sy, tw, big] of STARS) { const px = ((sx * 900 - VX * 0.04) % LW + LW) % LW, py = ((sy * 700 - VY * 0.04) % LH + LH) % LH, a = dk * (0.5 + 0.5 * Math.sin(t * (1 + tw * 3) + tw * 9)); x.globalAlpha = Math.min(1, a * 1.4); x.fillStyle = big ? '#ffffff' : '#d8d0ff'; x.fillRect(Math.round(px), Math.round(py), 1, 1); if (big) { x.fillRect(Math.round(px) - 1, Math.round(py), 3, 1); x.fillRect(Math.round(px), Math.round(py) - 1, 1, 3); } } x.globalAlpha = 1; }
      // sun and moon arc across the sky
      if (G.weather === 'sun') { const day = clampN((G.min - 360) / (1200 - 360), 0, 1), night = G.min >= 1140 || G.min < 360; const k2 = night ? ((G.min >= 1140 ? G.min - 1140 : G.min + 300) / 660) : day; const ax = LW * (0.1 + 0.8 * k2), ay = LH * (0.55 - Math.sin(k2 * Math.PI) * 0.42);
        if (!night) { x.drawImage(glow('rgba(255,236,180,0.55)'), ax - 34, ay - 34, 68, 68); x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(ax, ay, 9, 0, Math.PI * 2); x.fill(); } else { x.drawImage(glow('rgba(200,190,255,0.4)'), ax - 30, ay - 30, 60, 60); x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(ax, ay, 8, 0, Math.PI * 2); x.fill(); x.fillStyle = skyCache.a; x.beginPath(); x.arc(ax + 4, ay - 2, 7, 0, Math.PI * 2); x.fill(); } }
      if (G.day === FEST_DAY && G.season === 3 && G.min >= 1080) { for (let i = 0; i < 4; i++) { const ph = (t * 0.35 + i * 0.27) % 1, sx = ((i * 97 + Math.floor(t * 0.35 + i * 0.27) * 53) % LW), sy = 20 + (i * 41) % (LH * 0.4); if (ph < 0.25) { const k3 = ph / 0.25; x.strokeStyle = 'rgba(255,255,255,' + (1 - k3) + ')'; x.lineWidth = 1; x.beginPath(); x.moveTo(sx + k3 * 40, sy + k3 * 20); x.lineTo(sx + k3 * 40 - 14, sy + k3 * 20 - 7); x.stroke(); } } }
      // far islands
      const tone = dk > 0.3 ? 1 : 0; for (const f of FARISL) { const px = ((f.x - VX * 0.12 + t * 1.5) % (LW + 220) + LW + 220) % (LW + 220) - 110, py = f.y * 0.35 - VY * 0.12; if (py < -60 || py > LH + 10) continue; x.globalAlpha = 0.55; x.drawImage(farIsland(f.s, f.w, tone), Math.round(px), Math.round(py)); } x.globalAlpha = 1;
      // the sea of clouds
      for (const L of [0, 1]) { const par = L ? 0.55 : 0.3; for (const c of CLOUDS) { if (c.layer !== L) continue; const px = ((c.x - VX * par + t * (L ? 5 : 2.5)) % 2400 + 2400) % 2400 - 200, py = c.y - VY * par; if (px > LW + 10 || px + c.w < -10 || py > LH + 10 || py + c.h < -10) continue; x.globalAlpha = L ? 0.95 : 0.8; x.drawImage(cloudSprite(c.s, c.w, c.h, dk > 0.3 ? 1 : (G.min > 1040 || G.min < 420) ? 2 : 0), Math.round(px), Math.round(py)); } } x.globalAlpha = 1;
      if (dk > 0.05) { x.fillStyle = 'rgba(30,24,70,' + (dk * 0.55) + ')'; x.fillRect(0, 0, LW, LH); } }
    function drawGround(x) { const sx = Math.max(0, VX), sy = Math.max(0, VY), ex = Math.min(MW * TS, VX + LW), ey = Math.min(MH * TS, VY + LH); if (ex > sx && ey > sy) x.drawImage(GROUND, sx, sy, ex - sx, ey - sy, sx - VX, sy - VY, ex - sx, ey - sy); }
    const vis = (wx, wy, w, h) => wx + w > VX - 8 && wx < VX + LW + 8 && wy + h > VY - 8 && wy < VY + LH + 8;
    function drawWorld(g, t) { const x = LX, s = G.season; x.imageSmoothingEnabled = false; VX = Math.round(CAM.x - (g.ox + g.w / 2) / PSZ); VY = Math.round(CAM.y - (g.oy + g.h * 0.52) / PSZ);
      if (!GROUND || GROUND_KEY !== s + ':' + (G.moonBridge ? 1 : 0)) paintGround(s, G);
      drawSky(x, t); drawGround(x);
      const tx0 = Math.max(0, Math.floor(VX / TS) - 1), ty0 = Math.max(0, Math.floor(VY / TS) - 1), tx1 = Math.min(MW - 1, Math.ceil((VX + LW) / TS) + 1), ty1 = Math.min(MH - 1, Math.ceil((VY + LH) / TS) + 2);
      // water shimmer
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { if (TER[tI(tx, ty)] !== 3 || s === 3) continue; const h = hash(tx, ty, 71); const ph = (t * 0.6 + h) % 1; if (ph < 0.6) { x.fillStyle = 'rgba(255,255,255,' + (0.5 * Math.sin(ph / 0.6 * Math.PI)) + ')'; x.fillRect(tx * TS - VX + Math.floor(h * 10), ty * TS - VY + Math.floor(hash(tx, ty, 72) * 12), 4, 1); } if (h < 0.12) { x.fillStyle = '#6fbf72'; x.fillRect(tx * TS - VX + 5, ty * TS - VY + 6, 4, 2); x.fillStyle = '#ffb6d3'; x.fillRect(tx * TS - VX + 6, ty * TS - VY + 5, 1, 1); } }
      // soil
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const T = G.tiles[tI(tx, ty)]; if (!T || !T.till) continue; const m = (tileAt(tx, ty - 1) && tileAt(tx, ty - 1).till ? 1 : 0) | (tileAt(tx + 1, ty) && tileAt(tx + 1, ty).till ? 2 : 0) | (tileAt(tx, ty + 1) && tileAt(tx, ty + 1).till ? 4 : 0) | (tileAt(tx - 1, ty) && tileAt(tx - 1, ty).till ? 8 : 0); x.drawImage(soilSprite(m, T.wet ? 1 : 0, s), tx * TS - VX, ty * TS - VY); }
      // y-sorted things
      const L = [];
      for (const o of OB) { if (o.gone) continue; const os = G.obs[o.id]; const wx = o.x * TS, wy = o.y * TS; if (!vis(wx - 24, wy - 50, o.w * TS + 48, o.h * TS + 60)) continue; const sh = o.shake > 0 ? Math.round(Math.sin(t * 60) * 1.5) : 0;
        let im = null, dx = 0, dy = 0, shad = 0; switch (o.k) {
          case 'tree': if (os && os.stump) { im = stumpSprite(); dx = wx; dy = wy + 4; } else { im = treeSprite(o.kind, s); dx = wx + 8 - 17 + sh; dy = wy + 16 - 46 + 2; shad = 26; } break;
          case 'rock': case 'pebble': im = rockSprite(o.k, s); dx = wx - 1; dy = wy + (o.k === 'pebble' ? 4 : 1); shad = o.k === 'rock' ? 16 : 0; break;
          case 'twig': im = twigSprite(); dx = wx + 1; dy = wy + 5; break; case 'weed': im = weedSprite(s); dx = wx + 1; dy = wy + 3; break;
          case 'crystal': im = crystalSprite(); dx = wx - 1; dy = wy - 4; shad = 14; break; case 'lamp': im = lampSprite(); dx = wx + 3; dy = wy - 14; break; case 'bench': im = benchSprite(); dx = wx; dy = wy - 2; break;
          case 'flowerbed': im = flowerbedSprite(s); dx = wx; dy = wy + 1; break; case 'fountain': im = fountainSprite(s); dx = wx; dy = wy - 8; break; case 'well': im = wellSprite(); dx = wx - 1; dy = wy - 4; break;
          case 'bin': im = binSprite(); dx = wx; dy = wy - 6; break; case 'mailbox': im = mailSprite(); dx = wx + 1; dy = wy - 8; break; case 'shrine': im = shrineSprite(); dx = wx; dy = wy - 12; break; case 'boat': im = boatSprite(); dx = wx - 1; dy = wy + 2; break; }
        if (o.shake > 0) o.shake -= 1 / 60; if (im) L.push([wy + o.h * TS, shad, dx, dy, im, o]); }
      for (const id in BLD) { if (id === 'coop' && !G.coop) continue; const b = BLD[id], im = bldSprite(id, s), wx = b.x * TS - 3, wy = (b.y + b.h) * TS - im.height; if (!vis(wx, wy, im.width, im.height)) continue; L.push([(b.y + b.h) * TS - 1, 0, wx, wy, im, { bld: id }]); }
      for (const k in G.tiles) { const T = G.tiles[k]; if (!T.crop) continue; const tx = k % MW, ty = (k / MW) | 0; if (tx < tx0 || tx > tx1 || ty < ty0 || ty > ty1) continue; const st = cropStage(T); const im = st < 0 ? spr('deadcrop', 16, 30, P2 => { P2.line(8, 27, 8, 18, '#a8905a'); P2.line(8, 20, 5, 16, '#a8905a'); P2.line(8, 22, 11, 18, '#a8905a'); P2.outline(); }) : cropSprite(T.crop.id, st, s); L.push([ty * TS + 15, 0, tx * TS, ty * TS + 16 - 29, im, { crop: T }]); }
      for (const f of G.forage) { if (!vis(f.x * TS, f.y * TS, 16, 16)) continue; const im = f.id === 'egg' || f.id === 'begg' ? eggSprite(f.id === 'begg' ? 1 : 0) : itemIcon(f.id); L.push([f.y * TS + 12, 10, f.x * TS + (16 - im.width) / 2, f.y * TS + 14 - im.height + Math.round(Math.sin(t * 2 + f.x) * 0.6), im, { forage: f }]); }
      for (const [sx2, sy2] of G.sprinklers) L.push([sy2 * TS + 12, 0, sx2 * TS + 2, sy2 * TS + 2, sprinkSpr(), {}]);
      const night = G.min >= 1260 || G.min < 360;
      if (G.coop && !night && G.weather === 'sun') G.chickens.forEach((c, i) => L.push([c.y, 9, Math.round(c.x) - 7, Math.round(c.y) - 12, chickSprite(Math.floor(c.anim) % 2, c.col), { chick: c }]));
      if (CAT.x) L.push([CAT.y, 10, Math.round(CAT.x) - 8, Math.round(CAT.y) - 13, catSprite(Math.floor(CAT.anim) % 2, CAT.sleep ? 1 : 0), { cat: 1, flip: CAT.dir === 2 }]);
      for (const id in NPCST) { const n = NPCST[id]; if (n.inside) continue; if (!vis(n.x - 10, n.y - 30, 20, 34)) continue; const fr = n.path && n.path.length ? [1, 0, 2, 0][Math.floor(n.anim) % 4] : 0, dk2 = ['d', 'u', 's', 's'][n.dir]; L.push([n.y, 10, Math.round(n.x) - 8, Math.round(n.y) - 24, charSprite(NPCS[id].look, dk2, fr), { npc: id, flip: n.dir === 2 }]); }
      { const fr = P.moving ? [1, 0, 2, 0][Math.floor(P.anim) % 4] : 0; L.push([P.y, 10, Math.round(P.x) - 8, Math.round(P.y) - 24, charSprite(G.look, ['d', 'u', 's', 's'][P.dir], fr), { player: 1, flip: P.dir === 2 }]); }
      L.sort((a, b) => a[0] - b[0]);
      for (const [, shad, dx, dy, im, o] of L) { const X = Math.round(dx - VX), Y = Math.round(dy - VY); if (shad) { const sh = shadow(shad); x.drawImage(sh, X + im.width / 2 - sh.width / 2, Y + im.height - sh.height / 2 - 1); }
        if (o.flip) { x.save(); x.translate(X + im.width, Y); x.scale(-1, 1); x.drawImage(im, 0, 0); x.restore(); } else x.drawImage(im, X, Y);
        if (o.npc) { const id = o.npc, N = NPCS[id], ev = (N.ev || []).find(e => heartsOf(id) >= e.h && G.rel[id].ev.indexOf(e.h) < 0 && G.rel[id].met); const bob = Math.round(Math.sin(t * 4) * 1.5); if (isBday(id)) { x.drawImage(itemIcon('cookie'), X, Y - 14 + bob); } else if (ev && !G.flags.evToday) { x.drawImage(heartSpr(), X + 4, Y - 8 + bob); } else if (!G.rel[id].met) { x.fillStyle = '#ffffff'; x.fillRect(X + 7, Y - 9 + bob, 2, 5); x.fillRect(X + 7, Y - 3 + bob, 2, 2); } }
        if (o.player && P.swing > 0 && P.tool) { const k = 1 - P.swing / 0.28, ang = (P.dir === 2 ? -1 : 1) * (-1.2 + k * 2.2), off = [[0, 6], [0, -10], [-9, -4], [9, -4]][P.dir]; x.save(); x.translate(X + 8 + off[0], Y + 16 + off[1]); x.rotate(ang); if (P.dir === 2) x.scale(-1, 1); x.drawImage(itemIcon(P.tool), -4, -14); x.restore(); } }
      // fishing line
      if (G.fishing) { const F = G.fishing, bx = F.ph === 'cast' ? lerp(P.x, F.x, Math.min(1, F.t / 0.5)) : F.x, by = (F.ph === 'cast' ? lerp(P.y - 20, F.y, Math.min(1, F.t / 0.5)) - Math.sin(Math.min(1, F.t / 0.5) * Math.PI) * 16 : F.y) + (F.ph === 'bite' ? Math.sin(t * 40) * 2 : Math.sin(t * 3) * 0.8); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 1; x.beginPath(); x.moveTo(Math.round(P.x - VX + [2, 2, -10, 12][P.dir]), Math.round(P.y - VY - 22)); x.quadraticCurveTo((P.x + bx) / 2 - VX, Math.max(P.y, by) - VY, bx - VX, by - VY); x.stroke(); x.fillStyle = '#ff5a5a'; x.fillRect(Math.round(bx - VX) - 1, Math.round(by - VY) - 2, 3, 2); x.fillStyle = '#ffffff'; x.fillRect(Math.round(bx - VX) - 1, Math.round(by - VY), 3, 1); if (F.ph === 'bite') { x.fillStyle = '#ffffff'; x.fillRect(Math.round(P.x - VX) - 2, Math.round(P.y - VY) - 40, 5, 9); x.fillStyle = '#ff4a6a'; x.fillRect(Math.round(P.x - VX), Math.round(P.y - VY) - 39, 1, 5); x.fillRect(Math.round(P.x - VX), Math.round(P.y - VY) - 33, 1, 1); } }
      drawParts(x, t);
      // festival decorations over the plaza
      if (G.day === FEST_DAY && G.min >= 1020) drawFestival(x, t);
      // foreground wisps
      for (const c of CLOUDS) { if (c.layer !== 1 || c.s > 2) continue; const px = ((c.x * 1.3 - VX * 1.25 + t * 7) % 2600 + 2600) % 2600 - 300, py = c.y * 1.1 - VY * 1.25 + 300; if (px > LW || px + c.w < 0 || py > LH || py + c.h < 0) continue; x.globalAlpha = 0.22; x.drawImage(cloudSprite(c.s, c.w, c.h, 0), Math.round(px), Math.round(py)); } x.globalAlpha = 1;
      drawLight(x, t); drawWeather(x, t); }
    function drawWeather(x, t) { for (const p of G.parts) { if (p.k !== 'rain' && p.k !== 'snow') continue; const X = Math.round(p.x - VX), Y = Math.round(p.y - VY); if (p.k === 'rain') { x.strokeStyle = 'rgba(210,225,255,.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 2, Y + 7); x.stroke(); } else { x.fillStyle = '#ffffff'; x.fillRect(X, Y, p.ph % 2 > 1 ? 2 : 1, p.ph % 2 > 1 ? 2 : 1); } } }
    function drawFestival(x, t) { const cols = ['#ff7aa8', '#ffe27a', '#8ad8ff', '#b4ec90', '#c9a8ff'], lamps = OB.filter(o => o.k === 'lamp' && Math.abs(o.x - 72) < 10 && Math.abs(o.y - 46) < 7); for (let i = 0; i < lamps.length; i++) { const a = lamps[i], b = lamps[(i + 1) % lamps.length]; const ax = a.x * TS + 8 - VX, ay = a.y * TS - 12 - VY, bx = b.x * TS + 8 - VX, by = b.y * TS - 12 - VY; for (let k = 0; k <= 20; k++) { const u = k / 20, px = lerp(ax, bx, u), py = lerp(ay, by, u) + Math.sin(u * Math.PI) * 8; x.fillStyle = '#ffffff'; x.fillRect(Math.round(px), Math.round(py), 1, 1); if (k % 3 === 1) { x.fillStyle = G.season === 2 ? (Math.floor(t * 3 + k) % 2 ? '#ffe27a' : '#ffb84a') : cols[(k + i) % 5]; x.fillRect(Math.round(px) - 1, Math.round(py) + 1, 3, G.season === 2 ? 2 : 3); } } } }
    function ambient(dt, t) { const s = G.season, dk = darkness(G.min), n = G.parts.length; if (n > 260) return; const rx = () => VX + Math.random() * LW, ry = () => VY + Math.random() * LH;
      if (G.weather === 'rain' && Math.random() < dt * 60) for (let i = 0; i < 3; i++) G.parts.push({ k: 'rain', x: rx(), y: VY - 10 + Math.random() * LH * 0.3, vx: -30, vy: 260, t: 0, T: 0.5 + Math.random() * 0.6 });
      if ((G.weather === 'snow' || s === 3) && Math.random() < dt * (G.weather === 'snow' ? 30 : 6)) G.parts.push({ k: 'snow', x: rx(), y: VY - 6, vx: 6, vy: 18 + Math.random() * 12, t: 0, T: 6, ph: Math.random() * 6 });
      if (s === 0 && G.weather === 'sun' && Math.random() < dt * 4) G.parts.push({ k: 'petal', x: VX - 10, y: ry() - LH * 0.3, vx: 26 + Math.random() * 14, vy: 10 + Math.random() * 6, t: 0, T: 8, ph: Math.random() * 6 });
      if (s === 2 && Math.random() < dt * 4) G.parts.push({ k: 'fleaf', x: rx(), y: VY - 8, vx: 12, vy: 14 + Math.random() * 8, t: 0, T: 7, ph: Math.random() * 6, c: pickR(SEAS[2].leaf) });
      if (s === 1 && dk > 0.3 && G.weather === 'sun' && Math.random() < dt * 3) G.parts.push({ k: 'firefly', x: rx(), y: ry(), vx: 0, vy: 0, t: 0, T: 5, ph: Math.random() * 6 });
      if ((s === 0 || s === 1) && dk < 0.1 && G.weather === 'sun' && Math.random() < dt * 0.4) G.parts.push({ k: 'fly', x: rx(), y: ry(), vx: 10, vy: 0, t: 0, T: 7, ph: Math.random() * 6, c: pickR(['#ffb6d3', '#ffe27a', '#ffffff', '#c9a8ff']) });
      if (Math.random() < dt * 2) for (const id of ['cottage', 'bakery']) { const b = BLD[id]; G.parts.push({ k: 'smoke', x: (b.x + b.w) * TS - 18 + 3, y: (b.y + b.h) * TS - bldSprite(id, s).height - 8 + 16, vx: 4, vy: -10, t: 0, T: 3, ph: 0 }); }
      if (G.day === FEST_DAY && G.min >= 1080 && G.season === 1 && Math.random() < dt * 1.2) G.parts.push({ k: 'lantern', x: 66 * TS + Math.random() * 13 * TS, y: 50 * TS, vx: 3, vy: -14, t: 0, T: 14, ph: Math.random() * 6 });
      if (G.day === FEST_DAY && G.min >= 1080 && G.season === 0 && Math.random() < dt * 10) G.parts.push({ k: 'petal', x: rx(), y: VY - 6, vx: 10, vy: 16, t: 0, T: 7, ph: Math.random() * 6 }); }
    function stepParts(dt) { for (const p of G.parts) { p.t += dt; if (p.t < 0) continue; if (p.k === 'petal' || p.k === 'fleaf' || p.k === 'snow') { p.ph += dt * 2; p.x += (p.vx + Math.sin(p.ph) * 12) * dt; p.y += p.vy * dt; } else if (p.k === 'firefly' || p.k === 'fly') { p.ph += dt; p.x += (Math.sin(p.ph * 1.3) * 14 + p.vx * 0.3) * dt; p.y += Math.cos(p.ph * 1.7) * 10 * dt; } else if (p.k === 'smoke') { p.x += p.vx * dt; p.y += p.vy * dt; } else if (p.k === 'lantern') { p.ph += dt; p.x += Math.sin(p.ph) * 4 * dt; p.y += p.vy * dt; } else { p.x += p.vx * dt; p.y += p.vy * dt; if (p.k !== 'rain' && p.k !== 'heart' && p.k !== 'item') p.vy += 160 * dt; if (p.k === 'heart' || p.k === 'item') p.vy *= Math.pow(0.15, dt); } }
      G.parts = G.parts.filter(p => p.t < p.T && p.y < VY + LH + 40 && p.x > VX - 60 && p.x < VX + LW + 60); }
    function drawParts(x, t) { for (const p of G.parts) { if (p.t < 0) continue; const X = Math.round(p.x - VX), Y = Math.round(p.y - VY), k = p.t / p.T;
        switch (p.k) { case 'dirt': x.fillStyle = '#8a5a3a'; x.fillRect(X, Y, 2, 2); break; case 'splash': x.fillStyle = 'rgba(160,220,255,' + (1 - k) + ')'; x.fillRect(X, Y, 1, 2); break; case 'leaf': x.fillStyle = SEAS[G.season].leaf[0]; x.fillRect(X, Y, 2, 1); break; case 'rock': x.fillStyle = '#a69fb6'; x.fillRect(X, Y, 2, 2); break; case 'crystal': x.fillStyle = '#d8c8ff'; x.fillRect(X, Y, 2, 2); break;
          case 'spark': x.fillStyle = k < 0.5 ? '#ffffff' : '#fff2a0'; x.fillRect(X, Y, 1, 1); if (k < 0.3) { x.fillRect(X - 1, Y, 3, 1); x.fillRect(X, Y - 1, 1, 3); } break;
          case 'heart': x.globalAlpha = Math.min(1, (1 - k) * 2); x.drawImage(heartSpr(), X - 3, Y - 3); x.globalAlpha = 1; break; case 'item': x.globalAlpha = Math.min(1, (1 - k) * 2.5); x.drawImage(itemIcon(p.id), X - 8, Y - 8); x.globalAlpha = 1; break;
          case 'rain': case 'snow': break;
          case 'petal': x.fillStyle = Math.sin(p.ph) > 0 ? '#ffc4de' : '#ff9ec6'; x.fillRect(X, Y, Math.sin(p.ph) > 0 ? 2 : 1, 1); break; case 'fleaf': x.fillStyle = p.c; x.fillRect(X, Y, 2, Math.sin(p.ph) > 0 ? 2 : 1); break;
          case 'firefly': { const a = 0.5 + 0.5 * Math.sin(p.t * 5 + p.ph); x.globalAlpha = a * Math.min(1, (1 - k) * 3); x.drawImage(glow('rgba(255,240,120,0.8)'), X - 4, Y - 4, 8, 8); x.fillStyle = '#fff8b0'; x.fillRect(X, Y, 1, 1); x.globalAlpha = 1; break; }
          case 'fly': { const w = Math.sin(t * 18 + p.ph) > 0; x.fillStyle = p.c; x.fillRect(X - (w ? 1 : 0), Y, w ? 3 : 1, 1); x.fillStyle = '#3a2a3a'; x.fillRect(X, Y + 1, 1, 1); break; }
          case 'smoke': x.fillStyle = 'rgba(240,236,250,' + (0.55 * (1 - k)) + ')'; const r = 1 + k * 4; x.fillRect(Math.round(X - r / 2), Math.round(Y - r / 2), Math.round(r), Math.round(r)); break;
          case 'lantern': x.drawImage(glow('rgba(255,180,80,0.6)'), X - 7, Y - 7, 14, 14); x.fillStyle = '#ffb84a'; x.fillRect(X - 1, Y - 2, 3, 4); x.fillStyle = '#fff2b8'; x.fillRect(X, Y - 1, 1, 2); break; } } }
    function drawLight(x, t) { const dk = darkness(G.min) + (G.weather !== 'sun' ? 0.12 : 0); const ev = G.min >= 1000 && G.min < 1200 ? (G.min < 1100 ? (G.min - 1000) / 100 : 1 - (G.min - 1100) / 100) : 0;
      if (ev > 0) { x.globalCompositeOperation = 'soft-light'; x.fillStyle = 'rgba(255,140,80,' + (0.55 * ev) + ')'; x.fillRect(0, 0, LW, LH); x.globalCompositeOperation = 'source-over'; }
      if (G.min < 450 && G.min >= 360) { x.globalCompositeOperation = 'soft-light'; x.fillStyle = 'rgba(255,160,200,' + (0.5 * (1 - (G.min - 360) / 90)) + ')'; x.fillRect(0, 0, LW, LH); x.globalCompositeOperation = 'source-over'; }
      if (dk < 0.03) return; if (!drawLight.c || drawLight.c.width !== LW || drawLight.c.height !== LH) { drawLight.c = mkC(LW, LH); drawLight.x = drawLight.c.getContext('2d'); } const c = drawLight.c, l = drawLight.x;
      l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, LW, LH); l.fillStyle = 'rgba(16,12,48,' + Math.min(0.78, dk) + ')'; l.fillRect(0, 0, LW, LH); l.globalCompositeOperation = 'destination-out';
      const warm = [], cut = (wx, wy, r, a) => { const X = wx - VX, Y = wy - VY; if (X < -r || Y < -r || X > LW + r || Y > LH + r) return; l.globalAlpha = a || 1; l.drawImage(LIGHTSPR, X - r, Y - r, r * 2, r * 2); };
      cut(P.x, P.y - 10, 30, 0.75);
      if (dk > 0.15) { for (const id in BLD) { if (id === 'coop' && !G.coop) continue; const b = BLD[id], im = bldSprite(id, G.season), ox = b.x * TS - 3, oy = (b.y + b.h) * TS - im.height; (WINDOWS[id] || []).forEach(([wx, wy, ww, wh]) => { cut(ox + wx + ww / 2, oy + wy + wh / 2, 18, 0.9); warm.push([ox + wx, oy + wy, ww, wh]); }); cut((b.x + b.door) * TS + 8, (b.y + b.h) * TS + 4, 16, 0.5); }
        for (const o of OB) { if (o.gone) continue; if (o.k === 'lamp') cut(o.x * TS + 8, o.y * TS - 8, 40, 1); if (o.k === 'shrine') cut(o.x * TS + 24, o.y * TS, 34, 0.8); if (o.k === 'crystal') cut(o.x * TS + 8, o.y * TS + 4, 14, 0.6); if (o.k === 'tree' && o.kind === 'moon' && !(G.obs[o.id] && G.obs[o.id].stump)) cut(o.x * TS + 8, o.y * TS - 10, 26, 0.6); if (o.k === 'fountain') cut(o.x * TS + 24, o.y * TS + 8, 30, 0.4); }
        for (const p of G.parts) if (p.k === 'firefly' || p.k === 'lantern') cut(p.x, p.y, p.k === 'lantern' ? 14 : 8, 0.8);
        for (const k in G.tiles) { const T = G.tiles[k]; if (T.crop && T.crop.ripe && CROPS[T.crop.id].glow) cut((k % MW) * TS + 8, ((k / MW) | 0) * TS, 16, 0.7); } for (const f of G.forage) if (IT[f.id] && IT[f.id].glow) cut(f.x * TS + 8, f.y * TS + 8, 16, 0.8);
        if (G.day === FEST_DAY && G.min >= 1020) cut(72.5 * TS, 47 * TS, 110, 0.85); }
      l.globalAlpha = 1; l.globalCompositeOperation = 'source-over'; x.drawImage(c, 0, 0);
      if (dk > 0.15) { x.globalCompositeOperation = 'lighter'; const a = Math.min(1, (dk - 0.15) * 2.2); x.globalAlpha = a; for (const [wx, wy, ww, wh] of warm) { const X = wx - VX, Y = wy - VY; if (X < -20 || Y < -20 || X > LW || Y > LH) continue; x.fillStyle = 'rgba(255,200,110,.75)'; x.fillRect(X, Y, ww, wh); x.drawImage(glow('rgba(255,190,100,0.45)'), X + ww / 2 - 16, Y + wh / 2 - 16, 32, 32); }
        for (const o of OB) { if (o.gone || o.k !== 'lamp') continue; const X = o.x * TS + 8 - VX, Y = o.y * TS - 9 - VY; if (X < -30 || Y < -30 || X > LW + 30 || Y > LH + 30) continue; x.drawImage(glow('rgba(255,210,120,0.55)'), X - 22, Y - 22, 44, 44); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } }

    /* ---------- little animals ---------- */
    const CAT = { x: 0, y: 0, dir: 3, anim: 0, sleep: false, tx: 0, ty: 0, wait: 0 };
    function stepAnimals(dt) { const night = G.min >= 1260 || G.min < 360; if (!CAT.x) { CAT.x = 19 * TS; CAT.y = 45 * TS; }
      if (night || G.weather !== 'sun') { CAT.sleep = true; CAT.x += ((BLD.cottage.x + 2) * TS - CAT.x) * Math.min(1, dt * 0.5); CAT.y += ((BLD.cottage.y + BLD.cottage.h) * TS + 10 - CAT.y) * Math.min(1, dt * 0.5); }
      else { CAT.sleep = false; CAT.wait -= dt; if (CAT.wait <= 0) { CAT.tx = (11 + Math.random() * 12) * TS; CAT.ty = (43.5 + Math.random() * 3.5) * TS; CAT.wait = 3 + Math.random() * 5; } const dx = CAT.tx - CAT.x, dy = CAT.ty - CAT.y, d = Math.hypot(dx, dy); if (d > 2) { CAT.x += dx / d * 18 * dt; CAT.y += dy / d * 18 * dt; CAT.dir = dx < 0 ? 2 : 3; CAT.anim += dt * 6; } }
      for (const c of G.chickens) { if (!c.col) c.col = pickR(['#ffffff', '#f6e0c0', '#c88a5a']); c.wait = (c.wait || 0) - dt; if (c.wait <= 0 || c.tx == null) { c.tx = (29 + Math.random() * 9) * TS; c.ty = (41.5 + Math.random() * 3.2) * TS; c.wait = 2 + Math.random() * 4; } const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy); if (d > 2 && !solidAt(Math.floor((c.x + dx / d * 4) / TS), Math.floor(c.y / TS))) { c.x += dx / d * 14 * dt; c.y += dy / d * 14 * dt; c.anim = (c.anim || 0) + dt * 8; } else c.wait = Math.min(c.wait, 0.5); } }

    /* ---------- moving the farmer ---------- */
    const K = {}; let JOY = null;
    function canStand(px, py) { for (const [ox, oy] of [[-4, -3], [4, -3], [-4, 1], [4, 1]]) { const tx = Math.floor((px + ox) / TS), ty = Math.floor((py + oy) / TS); if (solidAt(tx, ty)) return false; } return true; }
    function stepPlayer(dt) { let mx = (K.r ? 1 : 0) - (K.l ? 1 : 0), my = (K.d ? 1 : 0) - (K.u ? 1 : 0); if (JOY && JOY.live) { const dx = JOY.x - JOY.ox, dy = JOY.y - JOY.oy, d = Math.hypot(dx, dy); if (d > 6) { mx = dx / Math.max(d, 28); my = dy / Math.max(d, 28); } }
      if (mx || my) P.path = null; if (P.swing > 0) { P.swing -= dt; P.moving = false; return; }
      if (P.path && P.path.length) { const [tx, ty] = P.path[0], gx = tx * TS + 8, gy = ty * TS + 12, dx = gx - P.x, dy = gy - P.y, d = Math.hypot(dx, dy); if (d < 2) { P.path.shift(); if (!P.path.length) { P.path = null; if (P.after) { const a = P.after; P.after = null; a(); } } } else { mx = dx / d; my = dy / d; } }
      const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; } P.moving = l > 0.05; if (!P.moving) { P.anim = 0; return; }
      const sp = 70 * (G.fast ? 1.3 : 1) * (G.energy <= 0 ? 0.6 : 1); const nx = P.x + mx * sp * dt, ny = P.y + my * sp * dt; if (canStand(nx, P.y)) P.x = nx; else if (P.path) { P.x = nx; } if (canStand(P.x, ny)) P.y = ny; else if (P.path) { P.y = ny; }
      P.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 3 : 2) : (my > 0 ? 0 : 1); P.anim += dt * 9; }
    const frontTile = () => { const [tx, ty] = tileOfPx(P.x, P.y - 4); const d = [[0, 1], [0, -1], [-1, 0], [1, 0]][P.dir]; return [tx + d[0], ty + d[1]]; };
    const bldAtTile = (x, y) => { for (const id in BLD) { if (id === 'coop' && !G.coop) continue; const b = BLD[id]; if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return id; } return null; };
    function whatAt(tx, ty) { const cx = tx * TS + 8, cy = tx === undefined ? 0 : ty * TS + 10;
      const n = npcNear(cx, cy + 2, 13); if (n) return { k: 'npc', id: n, label: 'Talk' };
      const b = bldAtTile(tx, ty); if (b) return { k: 'bld', id: b, label: b === 'cottage' ? 'Sleep' : SHOPS[b] ? 'Shop' : b === 'coop' ? 'Coop' : 'Knock' };
      const c = G.chickens.find(c2 => Math.hypot(c2.x - cx, c2.y - cy) < 12); if (c && G.weather === 'sun' && !(G.min >= 1260 || G.min < 360)) return { k: 'chick', c, label: 'Pet' };
      if (Math.hypot(CAT.x - cx, CAT.y - cy) < 12) return { k: 'cat', label: 'Pet' };
      const f = forageAt(tx, ty); if (f) return { k: 'forage', f, label: 'Pick up' };
      const oi = inM(tx, ty) ? OBG[tI(tx, ty)] : -1; if (oi >= 0) { const o = OB[oi]; const lab = { bin: 'Ship', mailbox: 'Mail', well: 'Refill', shrine: 'Offer', bench: 'Sit', fountain: 'Wish', tree: 'Chop', stump: 'Chop', rock: 'Mine', pebble: 'Mine', crystal: 'Mine', twig: 'Clear', weed: 'Clear', lamp: '' }[o.k]; return { k: 'ob', o, label: lab || '' }; }
      const T = tileAt(tx, ty); if (T && T.crop && T.crop.ripe) return { k: 'harvest', label: 'Harvest' };
      const s = held(); if (!s) return null; const I = IT[s.id] || {};
      if (s.id === 'hoe' && farmable(tx, ty) && !(T && T.till)) return { k: 'tool', label: 'Till' };
      if (s.id === 'can') { if (isWaterT(tx, ty)) return { k: 'tool', label: 'Refill' }; if (T && T.till) return { k: 'tool', label: 'Water' }; }
      if (I.t === 'seed' && T && T.till && !T.crop) return { k: 'tool', label: 'Plant' };
      if (s.id === 'rod' && (isWaterT(tx, ty) || isSkyT(tx, ty))) return { k: 'tool', label: 'Fish' };
      if (s.id === 'scythe' && T && T.crop && T.crop.dead) return { k: 'tool', label: 'Clear' };
      if (s.id === 'sprinkler' && farmable(tx, ty)) return { k: 'tool', label: 'Place' };
      if (I.t === 'food') return { k: 'eat', label: 'Eat' };
      if (I.t === 'tool') return { k: 'tool', label: 'Use' }; return null; }
    function actAt(tx, ty) { const w = whatAt(tx, ty); const s = held(); if (!w) { if (s && IT[s.id] && IT[s.id].t === 'tool') { P.swing = 0.28; P.tool = s.id; useTool(tx, ty); } return; }
      if (w.k === 'npc') return talkTo(w.id);
      if (w.k === 'bld') return enterBuilding(w.id);
      if (w.k === 'chick') { if (!w.c.pet) { w.c.pet = true; w.c.love = (w.c.love || 0) + 1; } hearts({ x: w.c.x, y: w.c.y + 12 }, 3); sfx(1200, 0.06, 0.03, 'sine'); toast('Cluck! The chicken looks happy.'); return; }
      if (w.k === 'cat') { hearts({ x: CAT.x, y: CAT.y + 12 }, 4); sfx(500, 0.15, 0.03, 'sine'); if (!G.catPet) { G.catPet = true; toast('Mochi purrs happily.'); } return; }
      if (w.k === 'forage') return pickForage(w.f);
      if (w.k === 'harvest') return harvest(tx, ty);
      if (w.k === 'eat') return eat(s.id);
      if (w.k === 'ob') { const o = w.o;
        if (o.k === 'bin') { if (!s || !IT[s.id] || !IT[s.id].p || IT[s.id].t === 'tool') { toast('Hold something to sell, then use the bin. Paid overnight.'); return; } const I = IT[s.id]; G.ship.push({ id: s.id, n: s.n }); toast('Shipped ' + s.n + ' ' + I.n + ' (+' + (I.p * s.n) + 'g tonight)', '#3f8a73', s.id); G.inv[G.sel] = null; sfx(400, 0.08, 0.04, 'triangle'); return; }
        if (o.k === 'mailbox') { if (G.mail.length) { G.mode = 'letter'; } else toast('No new mail.'); return; }
        if (o.k === 'well') { G.can = G.canMax; toast('Watering can refilled.'); burst(o.x, o.y, 'splash', 8); sfx(500, 0.15, 0.04, 'sine'); return; }
        if (o.k === 'shrine') { if (countOf('moonc') >= 5) { dlg(null, [['The shrine glows as you approach. Offer 5 Moon Crystals?', 'n', 1]], { after: () => { G.dlg = { npc: null, lines: [{ t: 'Offer 5 Moon Crystals?', e: 'n', narr: 1 }], i: 0, ch: 99, choices: [{ label: 'Offer them', fn: () => { takeItem('moonc', 5); addItem('pendant', 1); G.st.pendant = true; burst(o.x + 1, o.y, 'spark', 30); sfx(660, 0.3, 0.05, 'sine'); setTimeout(() => sfx(990, 0.4, 0.05, 'sine'), 150); dlg(null, [['The crystals melt into silver light... and a Moon Pendant rests on the altar.', 'n', 1], ['Give it to your sweetheart at 10 hearts to propose.', 'n', 1]]); } }, { label: 'Not yet', fn: () => { G.dlg = null; G.mode = 'play'; } }] }; } }); } else dlg(null, [['A quiet shrine of moonstone. The inscription reads:', 'n', 1], ['"Bring five pieces of the moon, and carry its promise to the one you love."', 'n', 1], ['(You have ' + countOf('moonc') + ' of 5 Moon Crystals.)', 'n', 1]]); return; }
        if (o.k === 'bench') { G.energy = Math.min(G.maxE, G.energy + 4); toast(o.overlook ? 'The whole sky stretches out below. It\'s breathtaking.' : 'You rest for a moment. The clouds drift by.'); return; }
        if (o.k === 'fountain') { if (G.gold >= 1) { G.gold -= 1; toast('You toss a coin and make a wish.'); burst(o.x + 1, o.y, 'spark', 8); } return; }
        if (s && IT[s.id] && IT[s.id].t === 'tool') { P.swing = 0.28; P.tool = s.id; useTool(tx, ty); } else toast({ tree: 'Select your axe to chop.', stump: 'Select your axe.', rock: 'Select your pickaxe.', pebble: 'Select your pickaxe or hoe.', crystal: 'Select your pickaxe.', twig: 'Select your axe or hoe.', weed: 'Select your scythe or hoe.' }[o.k] || ''); return; }
      if (w.k === 'tool') { if (s && IT[s.id] && IT[s.id].t === 'tool') { P.swing = 0.28; P.tool = s.id; } useTool(tx, ty); } }
    function eat(id) { const I = IT[id]; if (!I || !I.eat) return; if (G.energy >= G.maxE) { toast('You\'re full of energy already.'); return; } takeItem(id); G.energy = Math.min(G.maxE, G.energy + I.eat); if (I.fast) G.fast = true; toast('Ate ' + I.n + ' (+' + I.eat + ' energy' + (I.fast ? ', speed up' : '') + ')', '#3f8a73', id); sfx(500, 0.1, 0.04, 'triangle'); }
    function enterBuilding(id) { const b = BLD[id];
      if (id === 'cottage') { dlg(null, [['Go to bed and end the day?', 'n', 1]], { after: () => { G.dlg = { npc: null, lines: [{ t: 'Go to bed and end the day?', e: 'n', narr: 1 }], i: 0, ch: 99, choices: [{ label: 'Sleep', fn: () => { G.dlg = null; endDay(false); } }, { label: 'Not yet', fn: () => { G.dlg = null; G.mode = 'play'; } }] }; } }); return; }
      if (id === 'coop') { toast(G.chickens.length ? 'Your ' + G.chickens.length + ' chicken' + (G.chickens.length > 1 ? 's are' : ' is') + ' happy here.' : 'An empty coop. Buy chickens at Pip\'s store.'); return; }
      const S = SHOPS[id]; if (S) { const owner = S.npc, inside = NPCST[owner].inside === id, fest = G.day === FEST_DAY && G.min >= 1020; if (inside && G.min >= S.open[0] && G.min < S.open[1] && !fest) { G.shop = { id, scroll: 0 }; G.mode = 'shop'; sfx(700, 0.06, 0.03, 'triangle'); return; }
        const hh = t => { const h = Math.floor(t / 60), m = t % 60; return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? 'am' : 'pm'); }; toast(fest ? 'Closed for the festival tonight!' : b.n + ' is closed. Open ' + hh(S.open[0]) + ' to ' + hh(S.open[1]) + '.'); if (inside && G.min < 1260) { talkTo(owner, true); } return; }
      const res = Object.keys(NPCS).find(k => NPCS[k].home === id); if (res) { if (NPCST[res].inside === id) { if (G.min < 1260) { toast('Knock knock...'); talkTo(res, true); } else toast('It\'s late. ' + NPCS[res].name + ' is asleep.'); } else toast('Nobody\'s home.'); } }
    function tapWorld(tx, ty, tapNpc) { const [px, py] = tileOfPx(P.x, P.y - 4); const near = Math.abs(tx - px) + Math.abs(ty - py) <= 1 || (Math.abs(tx - px) <= 1 && Math.abs(ty - py) <= 1);
      const face = () => { const [ax, ay] = tileOfPx(P.x, P.y - 4); const dx = tx - ax, dy = ty - ay; if (dx || dy) P.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : (dy > 0 ? 0 : 1); };
      if (near) { face(); actAt(tx, ty); return; }
      // walk there: to the tile itself if it's free, otherwise to the best neighbour
      let goal = null; const b = bldAtTile(tx, ty); if (b) goal = [BLD[b].x + BLD[b].door, BLD[b].y + BLD[b].h];
      else if (!solidAt(tx, ty) && !tapNpc) goal = [tx, ty]; else { let best = 1e9; for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) { const nx = tx + dx, ny = ty + dy; if (solidAt(nx, ny)) continue; const d = Math.abs(nx - px) + Math.abs(ny - py); if (d < best) { best = d; goal = [nx, ny]; } } }
      if (!goal) return; const path = bfs(px, py, goal[0], goal[1]); if (!path) { toast('Can\'t get there from here.'); return; }
      const interesting = whatAt(tx, ty) || b; P.path = path; P.after = interesting && !(goal[0] === tx && goal[1] === ty && !b) ? () => { if (tapNpc) { const n = NPCST[tapNpc]; tx = Math.floor(n.x / TS); ty = Math.floor((n.y - 4) / TS); } face(); actAt(b ? goal[0] : tx, b ? goal[1] - 1 : ty); } : null; if (!path.length && P.after) { const a = P.after; P.after = null; a(); } }

    /* ---------- UI helpers (drawn crisp, in CSS pixels) ---------- */
    let HIT = []; const INK = '#4a3346', CREAM = '#fffaf2', EDGE = '#dccaf0', PINK = '#ff7aa8';
    const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    const panel = (c, x, y, w, h, o) => { o = o || {}; const r = o.r == null ? 14 : o.r; c.fillStyle = 'rgba(70,40,90,.22)'; rr(c, x + 2, y + 4, w, h, r); c.fill(); rr(c, x, y, w, h, r); c.fillStyle = o.fill || CREAM; c.fill(); c.lineWidth = o.lw || 2; c.strokeStyle = o.edge || EDGE; c.stroke(); };
    const txt = (c, s, x, y, sz, col, al, wt) => { c.font = (wt || 800) + ' ' + sz + 'px ' + UIF; c.fillStyle = col || INK; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
    const btn = (c, id, x, y, w, h, label, o) => { o = o || {}; panel(c, x, y, w, h, { fill: o.dis ? '#ece6f2' : o.fill || '#ffffff', edge: o.edge || (o.on ? PINK : EDGE), r: o.r == null ? 12 : o.r, lw: o.on ? 3 : 2 }); if (label) txt(c, label, x + w / 2, y + h / 2 + 1, o.sz || 14, o.dis ? '#a89ab8' : o.col || INK, 'center', 800); HIT.push({ id, x, y, w, h, dis: o.dis, fn: o.fn }); };
    const wrapT = (c, s, maxW, sz, wt) => { c.font = (wt || 700) + ' ' + sz + 'px ' + UIF; const out = []; s.split('\n').forEach(par => { let cur = ''; par.split(' ').forEach(wd => { const t2 = cur ? cur + ' ' + wd : wd; if (c.measureText(t2).width > maxW && cur) { out.push(cur); cur = wd; } else cur = t2; }); out.push(cur); }); return out; };
    const icon = (c, id, x, y, s) => { c.imageSmoothingEnabled = false; c.drawImage(itemIcon(id), Math.round(x), Math.round(y), s, s); };
    const heartRow = (c, x, y, n, sz, max) => { for (let i = 0; i < (max || 10); i++) { const full = i < n; c.fillStyle = full ? PINK : '#e8dcef'; const X = x + i * (sz + 2), Y = y; c.beginPath(); c.moveTo(X + sz / 2, Y + sz * 0.95); c.bezierCurveTo(X - sz * 0.2, Y + sz * 0.45, X + sz * 0.1, Y - sz * 0.15, X + sz / 2, Y + sz * 0.28); c.bezierCurveTo(X + sz * 0.9, Y - sz * 0.15, X + sz * 1.2, Y + sz * 0.45, X + sz / 2, Y + sz * 0.95); c.fill(); } };
    const fmtG = n => Math.floor(n).toLocaleString('en-US') + 'g';
    const clock = m => { const h = Math.floor(m / 60) % 24, mm = Math.floor(m % 60 / 10) * 10; return (h % 12 || 12) + ':' + String(mm).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); };
    function weatherIcon(c, x, y) { const w = G.weather; c.save(); c.translate(x, y); if (w === 'sun') { const night = G.min >= 1200 || G.min < 360; if (night) { c.fillStyle = '#ffe9a6'; c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = CREAM; c.beginPath(); c.arc(4, -3, 7.5, 0, Math.PI * 2); c.fill(); } else { c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#ffc93c'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * 9.5, Math.sin(a) * 9.5); c.lineTo(Math.cos(a) * 12.5, Math.sin(a) * 12.5); c.stroke(); } } }
      else { c.fillStyle = '#c8cde0'; c.beginPath(); c.arc(-5, 0, 6, 0, Math.PI * 2); c.arc(3, -3, 7, 0, Math.PI * 2); c.arc(7, 2, 5, 0, Math.PI * 2); c.rect(-5, 0, 12, 7); c.fill(); c.fillStyle = w === 'snow' ? '#ffffff' : '#6fb2e8'; for (let i = 0; i < 3; i++) { c.fillRect(-5 + i * 5, 10 + (i % 2) * 2, 2, w === 'snow' ? 2 : 4); } } c.restore(); }

    /* ---------- HUD ---------- */
    let ABTN = null;
    function drawHUD(g, c, t) { const w = g.w, h = g.h; HIT = [];
      panel(c, 8, 8, 136, 56); txt(c, SEASN(G.season) + ' ' + G.day + ' · ' + dayName(), 18, 23, 13, '#8a6aa8', 'left', 800); txt(c, clock(G.min), 18, 45, 20, INK, 'left', 900); weatherIcon(c, 124, 30);
      panel(c, 8, 70, 104, 26, { r: 13 }); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(23, 83, 7, 0, Math.PI * 2); c.fill(); c.fillStyle = '#e8a82a'; c.fillRect(21, 79, 4, 8); txt(c, fmtG(G.gold), 36, 84, 14, INK, 'left', 900);
      if (G.goal < GOALS.length) { const s = '★ ' + GOALS[G.goal].t; c.font = '800 11px ' + UIF; const tw = Math.min(w - 120, c.measureText(s).width + 20); panel(c, 8, 102, tw, 24, { r: 12, fill: '#fff0f6', edge: '#ffc4de' }); c.save(); rr(c, 8, 102, tw, 24, 12); c.clip(); txt(c, s, 18, 115, 11, '#b8507a', 'left', 800); c.restore(); }
      // energy
      const ex = w - 30, ey = 8, eh = 112; panel(c, ex, ey, 22, eh, { r: 11 }); const k = clampN(G.energy / G.maxE, 0, 1); c.fillStyle = k > 0.5 ? '#7fd36a' : k > 0.25 ? '#ffc93c' : '#ff6a7a'; rr(c, ex + 5, ey + 5 + (eh - 10) * (1 - k), 12, (eh - 10) * k, 6); c.fill(); txt(c, '⚡', ex + 11, ey + eh + 12, 13, INK, 'center');
      btn(c, 'bag', w - 76, 8, 40, 40, '', {}); drawBagIcon(c, w - 56, 28);
      // hotbar
      const n = 10, s = Math.min(40, Math.floor((w - 16) / n)), x0 = Math.round((w - s * n) / 2), y0 = h - s - 8; panel(c, x0 - 5, y0 - 5, s * n + 10, s + 10, { r: 14, fill: 'rgba(255,250,242,.92)' });
      for (let i = 0; i < n; i++) { const it = G.inv[i], X = x0 + i * s, on = G.sel === i; if (on) { rr(c, X + 1, y0 - 2, s - 2, s + 2, 9); c.fillStyle = '#ffe6f1'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = PINK; c.stroke(); } else { rr(c, X + 2, y0 + 1, s - 4, s - 4, 8); c.fillStyle = '#f6eefb'; c.fill(); }
        if (it) { const is = s >= 36 ? 32 : s >= 27 ? 24 : 16; icon(c, it.id, X + (s - is) / 2, y0 + (s - is) / 2 - (on ? 1 : 0), is); if (it.n > 1) { txt(c, String(it.n), X + s - 5, y0 + s - 9, 11, '#ffffff', 'right', 900); c.lineWidth = 3; c.strokeStyle = INK; c.font = '900 11px ' + UIF; c.strokeText(String(it.n), X + s - 5, y0 + s - 9); txt(c, String(it.n), X + s - 5, y0 + s - 9, 11, '#ffffff', 'right', 900); } if (it.id === 'can') { c.fillStyle = '#d8ecfa'; c.fillRect(X + 6, y0 + s - 6, s - 12, 3); c.fillStyle = '#4fa6e8'; c.fillRect(X + 6, y0 + s - 6, (s - 12) * G.can / G.canMax, 3); } }
        HIT.push({ id: 'slot' + i, x: X, y: y0 - 4, w: s, h: s + 8 }); }
      if (held()) { const nm = itemName(held().id); c.font = '800 12px ' + UIF; const tw = c.measureText(nm).width + 18; panel(c, w / 2 - tw / 2, y0 - 34, tw, 22, { r: 11, fill: 'rgba(255,250,242,.9)' }); txt(c, nm, w / 2, y0 - 22, 12, INK, 'center'); }
      // action button
      const ft = frontTile(), wa = G.mode === 'play' ? whatAt(ft[0], ft[1]) : null, lab = wa && wa.label ? wa.label : 'Use'; const ax = w - 50, ay = y0 - 76, ar = 31; ABTN = { x: ax, y: ay, r: ar + 8 };
      c.fillStyle = 'rgba(70,40,90,.25)'; c.beginPath(); c.arc(ax + 2, ay + 4, ar, 0, Math.PI * 2); c.fill(); const gr = c.createLinearGradient(0, ay - ar, 0, ay + ar); gr.addColorStop(0, wa ? '#ffa2c4' : '#efe6f6'); gr.addColorStop(1, wa ? '#f0709e' : '#d8cce6'); c.fillStyle = gr; c.beginPath(); c.arc(ax, ay, ar, 0, Math.PI * 2); c.fill(); c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.stroke(); txt(c, lab, ax, ay + 1, lab.length > 6 ? 12 : 14, wa ? '#ffffff' : '#8a7aa0', 'center', 900);
      if (JOY && JOY.live) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(JOY.ox, JOY.oy, 38, 0, Math.PI * 2); c.stroke(); const dx = JOY.x - JOY.ox, dy = JOY.y - JOY.oy, d = Math.hypot(dx, dy), m = Math.min(1, 30 / Math.max(d, 1)); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(JOY.ox + dx * m, JOY.oy + dy * m, 16, 0, Math.PI * 2); c.fill(); }
      else if (!G.flags.joyHint && G.day === 1 && G.season === 0 && G.year === 1) { c.globalAlpha = 0.55 + 0.25 * Math.sin(t * 3); txt(c, 'Drag here to walk · tap things to use them', 16, y0 - 52, 11, '#ffffff', 'left', 800); c.globalAlpha = 1; }
      drawToasts(c, w, t); }
    function drawBagIcon(c, x, y) { c.fillStyle = '#c98a5a'; rr(c, x - 11, y - 8, 22, 18, 6); c.fill(); c.fillStyle = '#e8a87a'; rr(c, x - 11, y - 8, 22, 7, 5); c.fill(); c.strokeStyle = '#8a5a3a'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - 9, 5, Math.PI, 0); c.stroke(); c.fillStyle = '#ffd23f'; c.fillRect(x - 2, y - 3, 4, 3); }
    function drawToasts(c, w, t) { let y = G.mode === 'play' ? 136 : 16; for (const ts of G.toasts) { const a = Math.min(1, (3.4 - ts.age) * 2, ts.age * 6); if (a <= 0) continue; c.globalAlpha = a; const lines = wrapT(c, ts.t, Math.min(w - 60, 280), 13, 800), lh = 17, bw = Math.max(...lines.map(l => c.measureText(l).width)) + (ts.icon ? 44 : 24), bh = lines.length * lh + 14, bx = w / 2 - bw / 2; panel(c, bx, y, bw, bh, { r: 13, fill: 'rgba(255,250,242,.96)' }); if (ts.icon) icon(c, ts.icon, bx + 9, y + bh / 2 - 10, 20); lines.forEach((l, i) => txt(c, l, bx + (ts.icon ? 34 : 12), y + 7 + lh / 2 + i * lh, 13, ts.c, 'left', 800)); y += bh + 6; c.globalAlpha = 1; } }

    /* ---------- dialogue box (everyday talk) ---------- */
    function drawTalk(g, c, t) { const w = g.w, h = g.h, D = G.dlg; if (!D) return; HIT = []; const L = D.lines[D.i] || D.lines[D.lines.length - 1], id = D.npc, N = id ? NPCS[id] : null;
      c.fillStyle = 'rgba(40,20,60,.18)'; c.fillRect(-g.ox, -g.oy, g.W, g.H);
      const nCh = D.choices && D.ch >= L.t.length ? D.choices.length : 0, bh = 132 + (nCh ? nCh * 46 + 4 : 0), by = h - bh - 10, bx = 10, bw = w - 20; const ps = w >= 440 ? 192 : 128;
      if (N) { const px = 22, py = by - ps + 6; c.fillStyle = mix(N.col, '#ffffff', 0.55); rr(c, px - 6, py + ps * 0.3, ps + 12, ps * 0.7, 18); c.fill(); c.imageSmoothingEnabled = false; c.drawImage(portrait(id, L.narr ? 'n' : L.e), px, py, ps, ps); }
      panel(c, bx, by, bw, bh, { r: 18 }); if (N) { panel(c, bx + 14, by - 16, 130, 30, { r: 15, fill: N.col, edge: '#ffffff' }); txt(c, N.name, bx + 28, by - 1, 15, '#ffffff', 'left', 900); if (!N.nonrom || true) heartRow(c, bx + bw - 14 - 10 * 12, by + 12, heartsOf(id), 10); }
      const lines = wrapT(c, L.t, bw - 36, 15, 700); let shown = Math.floor(D.ch); const ty0 = by + (N ? 40 : 28); lines.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, shown)); shown -= ln.length + 1; if (L.narr) { c.font = 'italic 700 15px ' + UIF; c.fillStyle = '#7a6a8a'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(part, bx + 18, ty0 + i * 21); } else txt(c, part, bx + 18, ty0 + i * 21, 15, INK, 'left', 700); });
      const done = D.ch >= L.t.length; if (done && !D.choices) { c.fillStyle = PINK; const ay = by + bh - 16 + Math.sin(t * 5) * 2; c.beginPath(); c.moveTo(bx + bw - 26, ay - 4); c.lineTo(bx + bw - 16, ay - 4); c.lineTo(bx + bw - 21, ay + 2); c.fill(); }
      if (nCh) { const top = by + bh - nCh * 46 - 8; D.choices.forEach((o, i) => btn(c, 'ch' + i, bx + 14, top + i * 46, bw - 28, 40, o.label, { fill: i === nCh - 1 && nCh > 1 ? '#ffffff' : '#fff0f6', edge: i === nCh - 1 && nCh > 1 ? EDGE : '#ffb3cf', sz: 15 })); } }
    function talkTap(p) { const D = G.dlg; if (!D) { G.mode = 'play'; return; } const L = D.lines[D.i]; if (L && D.ch < L.t.length) { D.ch = L.t.length; return; } if (D.choices) { for (const hh of HIT) if (hh.id.startsWith('ch') && p[0] >= hh.x && p[1] >= hh.y && p[0] < hh.x + hh.w && p[1] < hh.y + hh.h) { const o = D.choices[+hh.id.slice(2)]; G.dlg = null; G.mode = 'play'; sfx(800, 0.05, 0.03, 'triangle'); o.fn(); return; } return; }
      D.i++; D.ch = 0; if (D.i >= D.lines.length) { const a = D.after; G.dlg = null; G.mode = 'play'; if (a) a(); } }

    /* ---------- heart-event scenes ---------- */
    function drawScene(g, c, t) { const S = G.scene; if (!S) return; HIT = []; const w = g.w, h = g.h, N = NPCS[S.npc];
      const bg = backdrop(S.bg, S.tint), sc = Math.max(g.W / BGW, g.H / BGH); c.imageSmoothingEnabled = false; c.drawImage(bg, -g.ox + (g.W - BGW * sc) / 2, -g.oy + (g.H - BGH * sc) / 2, BGW * sc, BGH * sc);
      sceneFx(g, c, t, S, sc);
      const cur = S.steps[S.i] || ['', 'n']; const isQ = cur[0] === '?'; const prev = isQ ? (S.steps[S.i - 1] || ['', 'n']) : cur; const expr = prev[2] ? (prev[1] || 'n') : prev[1] || 'n';
      const nQ = isQ ? cur[1].length : 0, ps = Math.max(128, Math.min(Math.floor(Math.min(w * 0.7, h * 0.45) / 64) * 64, 256)), bh = isQ ? 44 + nQ * 48 : 140, by = h - bh - 12; const bob = Math.sin(t * 1.6) * 3;
      c.save(); c.globalAlpha = 0.95; c.drawImage(portrait(S.npc, expr), Math.round(w / 2 - ps / 2), Math.round(by - ps + 26 + bob), ps, ps); c.restore();
      if (S.ev && S.ev.t) { c.font = '900 14px ' + UIF; const s2 = '♥ ' + S.ev.t, tw = c.measureText(s2).width + 28; panel(c, w / 2 - tw / 2, 14, tw, 30, { r: 15, fill: 'rgba(255,250,242,.92)', edge: '#ffc4de' }); txt(c, s2, w / 2, 30, 14, '#d0507e', 'center', 900); }
      panel(c, 10, by, w - 20, bh, { r: 18, fill: 'rgba(255,250,242,.96)' });
      if (!isQ) { const narr = cur[2]; if (!narr) { panel(c, 24, by - 16, 120, 30, { r: 15, fill: N.col, edge: '#ffffff' }); txt(c, N.name, 38, by - 1, 15, '#ffffff', 'left', 900); } const lines = wrapT(c, fill(cur[0]), w - 56, 15, 700); let shown = Math.floor(S.ch); lines.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, shown)); shown -= ln.length + 1; if (narr) { c.font = 'italic 700 15px ' + UIF; c.fillStyle = '#7a6a8a'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(part, 28, by + 30 + i * 21); } else txt(c, part, 28, by + 30 + i * 21, 15, INK, 'left', 700); });
        if (S.ch >= fill(cur[0]).length) { c.fillStyle = PINK; const ay = by + bh - 16 + Math.sin(t * 5) * 2; c.beginPath(); c.moveTo(w - 46, ay - 4); c.lineTo(w - 36, ay - 4); c.lineTo(w - 41, ay + 2); c.fill(); } }
      else { txt(c, 'What do you do?', 28, by + 24, 15, '#b8507a', 'left', 900); cur[1].forEach((o, i) => { const lines = wrapT(c, o[0], w - 76, 14, 800); btn(c, 'sc' + i, 22, by + 42 + i * 48, w - 44, 42, lines.length > 1 ? '' : o[0], { fill: '#fff0f6', edge: '#ffb3cf', sz: 14 }); if (lines.length > 1) lines.slice(0, 2).forEach((l, j) => txt(c, l, w / 2, by + 42 + i * 48 + 13 + j * 16, 13, INK, 'center', 800)); }); } }
    function sceneFx(g, c, t, S, sc) { const W = g.W, H = g.H, k = S.bg; c.save(); c.translate(-g.ox, -g.oy);
      if (k === 'petals' || k === 'meadow' || k === 'dawn' || k === 'shop' && S.npc === 'wren') { for (let i = 0; i < 40; i++) { const ph = (t * (0.05 + (i % 7) * 0.01) + i * 0.137) % 1, x = ((i * 97) % W + ph * 120) % W, y = ph * H; c.fillStyle = i % 3 ? '#ffc4de' : '#ffffff'; c.fillRect(x, y, 4, 3); } }
      if (k === 'night' || k === 'comet' || k === 'starfall') { for (let i = 0; i < 30; i++) { const a = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); c.globalAlpha = a; c.fillStyle = '#ffffff'; const x = (i * 131) % W, y = (i * 71) % (H * 0.55); c.fillRect(x, y, 2, 2); } c.globalAlpha = 1; }
      if (k === 'starfall') for (let i = 0; i < 5; i++) { const ph = (t * 0.4 + i * 0.2) % 1; if (ph > 0.3) continue; const x0 = (i * 173) % W, y0 = 40 + (i * 61) % (H * 0.3), q = ph / 0.3; c.strokeStyle = 'rgba(255,255,255,' + (1 - q) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + q * 160, y0 + q * 80); c.lineTo(x0 + q * 160 - 40, y0 + q * 80 - 20); c.stroke(); }
      if (k === 'lantern') for (let i = 0; i < 16; i++) { const ph = (t * 0.03 + i * 0.0625) % 1, x = (i * 89) % W + Math.sin(t + i) * 10, y = H * (1 - ph); c.drawImage(glow('rgba(255,180,80,0.6)'), x - 18, y - 18, 36, 36); c.fillStyle = '#ffb84a'; c.fillRect(x - 4, y - 6, 8, 11); c.fillStyle = '#fff2b8'; c.fillRect(x - 1, y - 3, 3, 5); }
      if (k === 'fair') for (let i = 0; i < 14; i++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i); c.drawImage(glow('rgba(255,220,120,0.7)'), (i * 61) % W - 10, 60 + Math.sin(i) * 20, 20, 20); } c.globalAlpha = 1;
      if (k === 'sky' || k === 'dock') { c.globalAlpha = 0.5; for (let i = 0; i < 4; i++) { const x = ((t * 30 + i * 220) % (W + 200)) - 100; c.drawImage(cloudSprite(i, 90, 36, 0), x, H * (0.2 + i * 0.12), 180, 72); } c.globalAlpha = 1; }
      c.restore(); }
    function sceneTap(p) { const S = G.scene; const cur = S.steps[S.i]; if (cur && cur[0] === '?') { for (const hh of HIT) if (hh.id.startsWith('sc') && p[0] >= hh.x && p[1] >= hh.y && p[0] < hh.x + hh.w && p[1] < hh.y + hh.h) { sceneChoose(+hh.id.slice(2)); sfx(800, 0.05, 0.03, 'triangle'); return; } return; } sceneAdvance(); }

    /* ---------- shops ---------- */
    function drawShop(g, c, t) { const w = g.w, h = g.h, S = SHOPS[G.shop.id], owner = S.npc, N = NPCS[owner]; HIT = []; c.fillStyle = 'rgba(40,20,60,.35)'; c.fillRect(-g.ox, -g.oy, g.W, g.H);
      const px = 10, py = 54, pw = w - 20, ph = h - 70; panel(c, px, py, pw, ph, { r: 20 }); c.save(); rr(c, px, py, pw, 72, 20); c.clip(); c.fillStyle = mix(N.col, '#ffffff', 0.6); c.fillRect(px, py, pw, 72); c.restore();
      c.imageSmoothingEnabled = false; c.drawImage(portrait(owner, 'h'), px + 8, py + 4, 64, 64); txt(c, S.title, px + 80, py + 22, 16, INK, 'left', 900); txt(c, 'You have ' + fmtG(G.gold), px + 80, py + 44, 13, '#7a6a8a', 'left', 800);
      btn(c, 'shopx', px + pw - 44, py + 10, 34, 34, '✕', { sz: 16 }); btn(c, 'shoptalk', px + pw - 112, py + 10, 62, 34, 'Talk', { sz: 13 });
      const stock = S.stock(G).filter(r => !(r.once && G[r.once]) && !(r.once === 'coop' && G.coopPending) && !(r.once === 'moonBridge' && G.bridgePending)); const rh = Math.min(66, Math.floor((ph - 90) / Math.max(stock.length, 1))); let y = py + 82;
      stock.forEach((r, i) => { const I = IT[r.id] || SPECIAL_BUY[r.id], need = r.need || {}, canNeed = Object.keys(need).every(k => countOf(k) >= need[k]), req = r.req === 'coop' ? G.coop && G.chickens.length < 4 : true, can = G.gold >= r.price && canNeed && req;
        if (i % 2 === 0) { c.fillStyle = '#fbf3fd'; rr(c, px + 8, y, pw - 16, rh - 4, 10); c.fill(); }
        icon(c, r.id, px + 16, y + (rh - 4) / 2 - 16, 32); txt(c, I.n, px + 56, y + 16, 14, INK, 'left', 900);
        const sub = r.id === 'chicken' && !G.coop ? 'Needs a coop first.' : r.id === 'chicken' && G.chickens.length >= 4 ? 'Your coop is full.' : Object.keys(need).length ? 'Also needs ' + Object.keys(need).map(k => need[k] + ' ' + itemName(k)).join(', ') + '.' : I.d || (IT[r.id] && IT[r.id].eat ? '+' + IT[r.id].eat + ' energy' : '');
        const sl = wrapT(c, sub, pw - 160, 11, 700); sl.slice(0, 2).forEach((l, j) => txt(c, l, px + 56, y + 33 + j * 13, 11, canNeed ? '#8a7aa0' : '#d0507e', 'left', 700));
        const isSeed = IT[r.id] && IT[r.id].t === 'seed'; btn(c, 'buy:' + r.id + ':1', px + pw - (isSeed ? 128 : 82), y + (rh - 4) / 2 - 16, 70, 32, fmtG(r.price), { dis: !can, sz: 13, fill: '#fff0f6', edge: '#ffb3cf' }); if (isSeed) btn(c, 'buy:' + r.id + ':5', px + pw - 54, y + (rh - 4) / 2 - 16, 42, 32, '×5', { dis: G.gold < r.price * 5, sz: 13 });
        y += rh; }); }
    function buy(id, n) { const S = SHOPS[G.shop.id], r = S.stock(G).find(x => x.id === id); if (!r) return; const cost = r.price * n; if (G.gold < cost) { toast('Not enough gold.', '#d0507e'); return; } if (r.need && !Object.keys(r.need).every(k => countOf(k) >= r.need[k])) { toast('You need more materials.', '#d0507e'); return; }
      if (id === 'coop') { G.gold -= cost; Object.keys(r.need).forEach(k => takeItem(k, r.need[k])); G.coopPending = true; toast('Pip: "I\'ll have the coop built by morning, dear!"', '#3f8a73', 'coop'); return; }
      if (id === 'bridge') { G.gold -= cost; Object.keys(r.need).forEach(k => takeItem(k, r.need[k])); G.bridgePending = true; toast('Juni: "Bridge repairs tonight! Wear a hard hat tomorrow!"', '#3f8a73', 'bridge'); return; }
      if (id === 'chicken') { if (!G.coop || G.chickens.length >= 4) return; G.gold -= cost; const b = BLD.coop; G.chickens.push({ x: (b.x + b.door) * TS + 8, y: (b.y + b.h + 1) * TS, love: 0, pet: false, anim: 0, col: pickR(['#ffffff', '#f6e0c0', '#c88a5a']) }); toast('A chicken joined your farm! Pet it every day.', '#3f8a73', 'chicken'); sfx(1000, 0.08, 0.04, 'triangle'); return; }
      if (r.need) Object.keys(r.need).forEach(k => takeItem(k, r.need[k] * n)); if (!addItem(id, n)) return; G.gold -= cost; sfx(900, 0.06, 0.04, 'triangle'); toast('Bought ' + n + ' ' + itemName(id), '#3f8a73', id); }

    /* ---------- the bag: items, people, calendar ---------- */
    function drawBag(g, c, t) { const w = g.w, h = g.h; HIT = []; c.fillStyle = 'rgba(40,20,60,.35)'; c.fillRect(-g.ox, -g.oy, g.W, g.H); const px = 10, py = 44, pw = w - 20, ph = h - 56; panel(c, px, py, pw, ph, { r: 20 });
      const tabs = [['items', 'Items'], ['people', 'Hearts'], ['cal', 'Calendar']], tw = (pw - 70) / 3; tabs.forEach(([id, l], i) => btn(c, 'tab:' + id, px + 10 + i * tw, py + 10, tw - 6, 34, l, { on: G.tab === id, fill: G.tab === id ? '#fff0f6' : '#ffffff', sz: 13 })); btn(c, 'bagx', px + pw - 46, py + 10, 36, 34, '✕', { sz: 16 });
      const cy = py + 54; if (G.tab === 'people') return drawPeople(c, px, cy, pw, ph - 60, t); if (G.tab === 'cal') return drawCal(c, px, cy, pw, ph - 60);
      const cols = 6, s = Math.min(50, Math.floor((pw - 24) / cols)), gx = px + (pw - s * cols) / 2; for (let i = 0; i < 30; i++) { const X = gx + (i % cols) * s, Y = cy + Math.floor(i / cols) * s + (i >= 10 ? 8 : 0) + (i >= 10 ? 0 : 0), it = G.inv[i], on = G.bagSel === i;
        rr(c, X + 2, Y + 2, s - 4, s - 4, 9); c.fillStyle = i < 10 ? '#fff0f6' : '#f6eefb'; c.fill(); if (on || G.sel === i) { c.lineWidth = on ? 3 : 2; c.strokeStyle = on ? '#8a6ad8' : PINK; c.stroke(); }
        if (it) { icon(c, it.id, X + (s - 32) / 2, Y + (s - 32) / 2, 32); if (it.n > 1) { c.lineWidth = 3; c.strokeStyle = INK; c.font = '900 11px ' + UIF; c.textAlign = 'right'; c.strokeText(String(it.n), X + s - 6, Y + s - 10); txt(c, String(it.n), X + s - 6, Y + s - 10, 11, '#ffffff', 'right', 900); } }
        HIT.push({ id: 'bs' + i, x: X, y: Y, w: s, h: s }); }
      txt(c, 'Top row = hotbar. Tap two slots to swap them.', px + pw / 2, cy + s * 5 + 22, 11, '#a090b8', 'center', 700);
      const sel = G.bagSel != null ? G.inv[G.bagSel] : null, iy = cy + s * 5 + 40; if (sel) { const I = IT[sel.id] || {}; icon(c, sel.id, px + 18, iy, 40); txt(c, I.n || sel.id, px + 68, iy + 10, 16, INK, 'left', 900); const d = I.d || (I.t === 'crop' ? 'Sells for ' + I.p + 'g. Tastes like sunshine.' : I.t === 'fish' ? 'Sells for ' + I.p + 'g.' : I.eat ? 'Restores ' + I.eat + ' energy.' + (I.fast ? ' Makes you walk faster today.' : '') : I.p ? 'Sells for ' + I.p + 'g.' : ''); wrapT(c, d, pw - 90, 12, 700).slice(0, 3).forEach((l, j) => txt(c, l, px + 68, iy + 30 + j * 15, 12, '#7a6a8a', 'left', 700)); if (I.eat) btn(c, 'eat', px + pw - 86, iy, 70, 34, 'Eat', { fill: '#fff0f6', edge: '#ffb3cf' }); } }
    function drawPeople(c, px, py, pw, ph, t) { const ids = Object.keys(NPCS), rh = Math.min(78, Math.floor(ph / ids.length)); ids.forEach((id, i) => { const N = NPCS[id], r = G.rel[id], y = py + i * rh; if (i % 2 === 0) { c.fillStyle = '#fbf3fd'; rr(c, px + 8, y, pw - 16, rh - 4, 12); c.fill(); }
        const ps = Math.min(64, rh - 8); c.fillStyle = mix(N.col, '#ffffff', 0.5); rr(c, px + 14, y + (rh - 4 - ps) / 2, ps, ps, 12); c.fill(); c.imageSmoothingEnabled = false; if (r.met) c.drawImage(portrait(id, G.spouse === id || G.dating === id ? 'b' : 'n'), px + 14, y + (rh - 4 - ps) / 2, ps, ps); else txt(c, '?', px + 14 + ps / 2, y + rh / 2, 22, '#ffffff', 'center', 900);
        const tx = px + 24 + ps; txt(c, r.met ? N.name : '???', tx, y + 14, 15, INK, 'left', 900); const tag = G.spouse === id ? 'Spouse' : G.dating === id ? 'Dating' : N.nonrom ? 'Shopkeeper' : ''; if (tag) { c.font = '900 11px ' + UIF; const tw2 = c.measureText(tag).width + 14; panel(c, tx + c.measureText(r.met ? N.name : '???').width + 30, y + 5, tw2, 18, { r: 9, fill: '#ffe0ee', edge: '#ffb3cf', lw: 1 }); txt(c, tag, tx + c.measureText(r.met ? N.name : '???').width + 30 + tw2 / 2, y + 14.5, 11, '#d0507e', 'center', 900); }
        heartRow(c, tx, y + 26, heartsOf(id), 11); const bd = N.bday; txt(c, 'Birthday: ' + SEASN(bd[0]) + ' ' + bd[1] + (r.talked ? '  ·  talked ✓' : '') + (r.gifted ? '  ·  gift ✓' : ''), tx, y + 50, 11, '#8a7aa0', 'left', 700);
        r.loves.slice(0, 4).forEach((it, k) => icon(c, it, px + pw - 30 - k * 22, y + 8, 18)); }); }
    function drawCal(c, px, py, pw, ph) { txt(c, SEASN(G.season) + ', Year ' + G.year, px + pw / 2, py + 12, 17, INK, 'center', 900); const cols = 4, cw = (pw - 28) / cols, chh = Math.min(84, (ph - 40) / 3);
      for (let d = 1; d <= SEASON_DAYS; d++) { const i = d - 1, X = px + 14 + (i % cols) * cw, Y = py + 32 + Math.floor(i / cols) * chh, today = d === G.day; rr(c, X + 3, Y + 3, cw - 6, chh - 6, 12); c.fillStyle = today ? '#ffe0ee' : '#fbf3fd'; c.fill(); if (today) { c.lineWidth = 2.5; c.strokeStyle = PINK; c.stroke(); } txt(c, String(d), X + 12, Y + 16, 14, d < G.day ? '#b8a8c8' : INK, 'left', 900);
        if (d === FEST_DAY) { txt(c, '★', X + cw - 18, Y + 16, 15, '#ffb020', 'center'); txt(c, FEST[G.season].n, X + cw / 2, Y + chh - 16, 10, '#b8507a', 'center', 800); }
        Object.keys(NPCS).forEach(id => { const b = NPCS[id].bday; if (b[0] === G.season && b[1] === d) { c.imageSmoothingEnabled = false; c.drawImage(portrait(id, 'h'), X + cw / 2 - 18, Y + chh / 2 - 16, 36, 36); txt(c, NPCS[id].name, X + cw / 2, Y + chh - 14, 10, '#8a6aa8', 'center', 800); } }); } }

    /* ---------- letters, end of day, fishing ---------- */
    function drawLetter(g, c, t) { const w = g.w, h = g.h; HIT = []; const L = LETTERS[G.mail[0]]; if (!L) { G.mail.shift(); G.mode = 'play'; return; } c.fillStyle = 'rgba(40,20,60,.4)'; c.fillRect(-g.ox, -g.oy, g.W, g.H);
      const pw = Math.min(w - 30, 360), lines = wrapT(c, L[1], pw - 48, 14, 700), ph = Math.min(h - 80, lines.length * 19 + 96), px = (w - pw) / 2, py = Math.max(50, (h - ph) / 2);
      panel(c, px, py, pw, ph, { r: 8, fill: '#fff6e6', edge: '#e8d0b0' }); for (let y = py + 58; y < py + ph - 20; y += 19) { c.fillStyle = 'rgba(200,170,140,.18)'; c.fillRect(px + 20, y + 8, pw - 40, 1); } txt(c, 'Letter from ' + L[0], px + 24, py + 30, 16, '#b8507a', 'left', 900); lines.forEach((l, i) => txt(c, l, px + 24, py + 62 + i * 19, 14, '#5a4256', 'left', 700)); txt(c, G.mail.length > 1 ? 'tap for the next letter' : 'tap to close', px + pw / 2, py + ph - 14, 11, '#a090b8', 'center', 700); }
    function drawDayEnd(g, c, t) { const w = g.w, h = g.h, S = G.summary; HIT = []; const gr = c.createLinearGradient(0, -g.oy, 0, g.H - g.oy); gr.addColorStop(0, '#1d1a46'); gr.addColorStop(1, '#5a4a8a'); c.fillStyle = gr; c.fillRect(-g.ox, -g.oy, g.W, g.H);
      for (let i = 0; i < 60; i++) { c.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i); c.fillStyle = '#ffffff'; c.fillRect((i * 97) % w, (i * 53) % (h * 0.6), 2, 2); } c.globalAlpha = 1;
      if (S.morning) { const k = Math.min(1, S.t / 0.6); c.globalAlpha = k; txt(c, 'Good morning!', w / 2, h * 0.36, 30, '#ffffff', 'center', 900); txt(c, SEASN(G.season) + ' ' + G.day + ' · ' + dayName() + ', Year ' + G.year, w / 2, h * 0.36 + 40, 17, '#ffd8ec', 'center', 800); txt(c, G.weather === 'rain' ? 'Rain today. Your crops are watered.' : G.weather === 'snow' ? 'Snow today.' : 'Clear skies today.', w / 2, h * 0.36 + 70, 14, '#d8d0ff', 'center', 700); if (G.day === FEST_DAY) txt(c, '★ ' + FEST[G.season].n + ' tonight in the plaza! ★', w / 2, h * 0.36 + 100, 15, '#ffe27a', 'center', 900); const bday = Object.keys(NPCS).find(isBday); if (bday) txt(c, 'It\'s ' + NPCS[bday].name + '\'s birthday!', w / 2, h * 0.36 + 126, 14, '#ffd8ec', 'center', 800); c.globalAlpha = 1; if (S.t > 0.5) btn(c, 'wake', w / 2 - 80, h * 0.72, 160, 46, 'Start the day', { fill: '#fff0f6', edge: '#ffb3cf', sz: 16 }); return; }
      txt(c, S.passedOut ? 'You passed out!' : 'Sweet dreams', w / 2, 70, 28, '#ffffff', 'center', 900); txt(c, S.passedOut ? 'Pip found you and carried you home.' : 'Day ' + (G.day === 1 ? SEASON_DAYS : G.day - 1) + ' is done.', w / 2, 104, 14, '#d8d0ff', 'center', 700);
      const pw = Math.min(w - 40, 320), px = (w - pw) / 2, rows = S.items.slice(0, 9); panel(c, px, 130, pw, Math.max(90, rows.length * 34 + 70), { r: 16 }); txt(c, 'Shipped today', px + 18, 152, 14, '#8a6aa8', 'left', 900);
      if (!rows.length) txt(c, 'Nothing shipped. Put crops in the bin to earn gold.', px + pw / 2, 186, 12, '#8a7aa0', 'center', 700); rows.forEach(([id, n, v], i) => { const y = 168 + i * 34; icon(c, id, px + 16, y, 26); txt(c, n + ' × ' + itemName(id), px + 50, y + 13, 13, INK, 'left', 800); txt(c, '+' + fmtG(v), px + pw - 18, y + 13, 13, '#3f8a73', 'right', 900); });
      const ty = 168 + Math.max(1, rows.length) * 34 + 10; txt(c, 'Total', px + 18, ty + 6, 15, INK, 'left', 900); txt(c, '+' + fmtG(S.total), px + pw - 18, ty + 6, 16, '#3f8a73', 'right', 900);
      btn(c, 'sleep', w / 2 - 80, Math.min(h - 70, ty + 50), 160, 46, 'Good night', { fill: '#fff0f6', edge: '#ffb3cf', sz: 16 }); }
    function drawFish(g, c, t) { const F = G.fishing; if (!F || F.ph !== 'reel') { drawToasts(c, g.w, t); if (F && (F.ph === 'wait' || F.ph === 'cast')) txt(c, 'Wait for the bite...', g.w / 2, g.h - 60, 14, '#ffffff', 'center', 900); if (F && F.ph === 'bite') txt(c, 'TAP NOW!', g.w / 2, g.h - 60, 22, '#ff5a7a', 'center', 900); return; }
      const bh = Math.min(260, g.h * 0.5), bw = 40, bx = g.w - 90, by = g.h / 2 - bh / 2; panel(c, bx - 10, by - 14, bw + 64, bh + 28, { r: 16 }); rr(c, bx, by, bw, bh, 10); c.fillStyle = '#cfeaf8'; c.fill();
      const zy = by + bh * (1 - F.bar - F.bh); rr(c, bx + 3, zy, bw - 6, bh * F.bh, 8); c.fillStyle = F.zone ? '#8fe08a' : '#b8e8a8'; c.fill();
      const fy = by + bh * (1 - F.f) - 16; c.imageSmoothingEnabled = false; c.drawImage(itemIcon(F.fish), bx + bw / 2 - 16 + Math.sin(t * 20) * (F.zone ? 1 : 2), fy, 32, 32);
      rr(c, bx + bw + 14, by, 12, bh, 6); c.fillStyle = '#efe6f6'; c.fill(); rr(c, bx + bw + 14, by + bh * (1 - F.prog), 12, bh * F.prog, 6); c.fillStyle = F.prog > 0.7 ? '#7fd36a' : F.prog > 0.35 ? '#ffc93c' : '#ff7a8a'; c.fill();
      txt(c, 'Hold to raise the green bar', g.w / 2 - 50, g.h - 50, 13, '#ffffff', 'center', 900); }

    /* ---------- title and character creation ---------- */
    const CREATE = { hair: 0, style: 0, top: 0, skin: 0, name: 0 }; const SKINS2 = ['#f6d6c0', '#f0c19c', '#c88d68', '#8d5b3d'], NAMES = ['Greg', 'Paul', 'Sunny', 'Basil', 'Robin', 'Mika'];
    function createLook() { return { skin: SKINS2[CREATE.skin], hair: PLAYER_LOOKS.hair[CREATE.hair], style: PLAYER_LOOKS.style[CREATE.style], eye: '#5a4030', top: PLAYER_LOOKS.top[CREATE.top], top2: '#f2e6d6', acc: '' }; }
    function drawTitle(g, c, t) { const w = g.w, h = g.h; HIT = [];
      const k = (t * 0.02) % 1; CAM.x = lerp(30 * TS, 72 * TS, 0.5 - 0.5 * Math.cos(k * Math.PI * 2)); CAM.y = 44 * TS + Math.sin(t * 0.05) * 60; G.min = 1060; drawWorld(g, t); c.imageSmoothingEnabled = false; c.drawImage(LC, -g.ox, -g.oy, LW * PSZ, LH * PSZ);
      const vg = c.createLinearGradient(0, -g.oy, 0, g.H - g.oy); vg.addColorStop(0, 'rgba(255,220,240,.25)'); vg.addColorStop(0.55, 'rgba(255,230,245,0)'); vg.addColorStop(1, 'rgba(60,30,90,.55)'); c.fillStyle = vg; c.fillRect(-g.ox, -g.oy, g.W, g.H);
      if (G.mode === 'create') return drawCreate(g, c, t);
      const ty = h * 0.22, fs = Math.min(64, w * 0.17); c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + fs + 'px ' + UIF; c.lineJoin = 'round'; for (const [txt2, yy] of [['Petal', ty], ['Isles', ty + fs * 0.95]]) { c.lineWidth = 12; c.strokeStyle = '#8a6ad8'; c.strokeText(txt2, w / 2 + 3, yy + 5); c.lineWidth = 9; c.strokeStyle = '#ff7aa8'; c.strokeText(txt2, w / 2, yy); c.fillStyle = '#ffffff'; c.fillText(txt2, w / 2, yy); } c.restore();
      txt(c, 'farm · fall in love · float above the clouds', w / 2, ty + fs * 1.75, 13, '#ffffff', 'center', 800);
      const bw = Math.min(240, w - 60), bx = w / 2 - bw / 2; let by = h * 0.6; if (hasSave()) { btn(c, 'cont', bx, by, bw, 48, 'Continue', { fill: '#fff0f6', edge: '#ff9ec6', sz: 18 }); by += 58; btn(c, 'new', bx, by, bw, 42, 'New farm', { sz: 15 }); } else btn(c, 'new', bx, by, bw, 50, 'Start your farm', { fill: '#fff0f6', edge: '#ff9ec6', sz: 18 }); }
    function drawCreate(g, c, t) { const w = g.w, h = g.h, pw = Math.min(w - 24, 380), px = (w - pw) / 2, py = Math.max(30, h * 0.08), ph = Math.min(h - 60, 520); panel(c, px, py, pw, ph, { r: 22 });
      txt(c, 'Your farmer', px + pw / 2, py + 26, 20, INK, 'center', 900); const L = createLook(), cs = 4, dirs = ['d', 's', 'u']; c.imageSmoothingEnabled = false; const dk = dirs[Math.floor(t / 1.6) % 3]; c.drawImage(charSprite(L, dk, Math.floor(t * 4) % 3), px + pw / 2 - 8 * cs, py + 44, 16 * cs, 26 * cs);
      let y = py + 160; const row = (label, items, key, draw) => { txt(c, label, px + 18, y + 4, 12, '#8a6aa8', 'left', 900); const n = items.length, s = Math.min(40, (pw - 36) / n - 4); items.forEach((v, i) => { const X = px + 18 + i * (s + 4), on = CREATE[key] === i; rr(c, X, y + 14, s, s, 10); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = on ? 3 : 1.5; c.strokeStyle = on ? PINK : EDGE; c.stroke(); draw(v, X, y + 14, s, i); HIT.push({ id: 'cr:' + key + ':' + i, x: X, y: y + 14, w: s, h: s }); }); y += s + 26; };
      row('Hair colour', PLAYER_LOOKS.hair, 'hair', (v, X, Y, s) => { c.fillStyle = v; c.beginPath(); c.arc(X + s / 2, Y + s / 2, s / 2 - 6, 0, Math.PI * 2); c.fill(); });
      row('Hair style', PLAYER_LOOKS.style, 'style', (v, X, Y, s, i) => { const l2 = Object.assign({}, L, { style: v }); c.drawImage(charSprite(l2, 'd', 0), X + s / 2 - 8, Y + 1, 16, 26 * (s - 2) / 26 > 26 ? 26 : s - 2); });
      row('Outfit', PLAYER_LOOKS.top, 'top', (v, X, Y, s) => { c.fillStyle = v; rr(c, X + 7, Y + 9, s - 14, s - 16, 5); c.fill(); });
      row('Skin', SKINS2, 'skin', (v, X, Y, s) => { c.fillStyle = v; c.beginPath(); c.arc(X + s / 2, Y + s / 2, s / 2 - 6, 0, Math.PI * 2); c.fill(); });
      txt(c, 'Name', px + 18, y + 4, 12, '#8a6aa8', 'left', 900); btn(c, 'cr:name', px + 18, y + 14, pw - 36, 40, NAMES[CREATE.name] + '   ⟳', { sz: 16 }); y += 66;
      btn(c, 'begin', px + 18, Math.min(py + ph - 58, y), pw - 36, 46, 'Begin', { fill: '#fff0f6', edge: '#ff9ec6', sz: 18 }); }
    function startNew() { newGame(createLook(), NAMES[CREATE.name]); G.mode = 'play'; GROUND = null; CAM.x = P.x; CAM.y = P.y;
      playScene('pip', { t: 'Welcome to Petal Isles', bg: 'dawn', s: [['Your grandmother left you her little farm on the Petal Isles, a handful of islands drifting above the clouds.', 'n', 1], ['Rowan rowed you in through the morning mist. And waiting at the end of the dock...', 'n', 1], ['There you are! Welcome home, dear. I\'m Pip. I was your grandmother\'s best friend.', 'h'], ['The farm\'s been asleep for years. Weeds and stones everywhere, but the soil is good.', 'n'], ['Your mailbox has a letter from me with everything you need. Then come meet everyone across the east bridge!', 'h'], ['Oh, and dear? The people here are... lovely. Don\'t be shy.', 'b']] }); G.rel.pip.met = true; G.afterScene = () => { G.mode = 'letter'; }; }

    /* ---------- the game object ---------- */
    return Object.assign({
      sk, hold: true, noVeil: true, title: 'Petal Isles', how: 'Farm, fish, make friends and fall in love on islands above the clouds.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      layout() { if (this.W) geomR(this); }, enter() {},
      reset() { if (!this._init) { this._init = true; freshState(); genMap(G); placeObjects(); indexObjects(G); } G.mode = 'title'; this.state = 'ready'; },
      act(id, p) { const g = this; sfx(620, 0.035, 0.03, 'triangle');
        if (id === 'new') { CREATE.name = 0; G.mode = 'create'; return; } if (id === 'cont') { if (load()) { G.mode = 'play'; GROUND = null; CAM.x = P.x; CAM.y = P.y; g.state = 'run'; } else G.mode = 'create'; return; }
        if (id.startsWith('cr:')) { const [, k, v] = id.split(':'); if (k === 'name') CREATE.name = (CREATE.name + 1) % NAMES.length; else CREATE[k] = +v; return; } if (id === 'begin') { startNew(); g.state = 'run'; return; }
        if (id === 'bag') { G.mode = 'bag'; G.tab = G.tab || 'items'; G.bagSel = null; return; } if (id === 'bagx') { G.mode = 'play'; return; } if (id.startsWith('tab:')) { G.tab = id.slice(4); return; }
        if (id.startsWith('bs')) { const i = +id.slice(2); if (G.bagSel == null) { G.bagSel = i; if (i < 10) G.sel = i; } else if (G.bagSel === i) { G.bagSel = null; } else { const a = G.inv[G.bagSel]; G.inv[G.bagSel] = G.inv[i]; G.inv[i] = a; G.bagSel = null; } return; }
        if (id === 'eat') { const s = G.inv[G.bagSel]; if (s) eat(s.id); return; }
        if (id.startsWith('slot')) { G.sel = +id.slice(4); return; }
        if (id === 'shopx') { G.shop = null; G.mode = 'play'; return; } if (id === 'shoptalk') { const o = SHOPS[G.shop.id].npc; G.shop = null; G.mode = 'play'; talkTo(o, true); return; } if (id.startsWith('buy:')) { const [, it, n] = id.split(':'); buy(it, +n); return; }
        if (id === 'sleep') { G.summary.morning = true; G.summary.t = 0; return; } if (id === 'wake') { G.summary = null; G.mode = G.mail.length ? 'letter' : 'play'; if (G.mode === 'play') morning(); else G.afterMail = 1; return; } },
      bind(cv) { const g = this; cv.addEventListener('contextmenu', e => e.preventDefault());
        const hit = p => { for (let i = HIT.length - 1; i >= 0; i--) { const q = HIT[i]; if (!q.dis && p[0] >= q.x && p[1] >= q.y && p[0] < q.x + q.w && p[1] < q.y + q.h) return q; } return null; };
        cv.addEventListener('pointerdown', e => { const p = ptrPos(cv, e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} G.holdP = true; G.touch = G.touch || e.pointerType !== 'mouse';
          const m = G.mode; if (m === 'talk') { talkTap(p); return; } if (m === 'scene') { sceneTap(p); return; } if (m === 'fish') { fishTap(); return; }
          if (m === 'letter') { G.mail.shift(); if (!G.mail.length) { G.mode = 'play'; if (G.after) { const a = G.after; G.after = null; a(); } if (G.afterMail) { G.afterMail = 0; morning(); } } return; }
          const q = hit(p); if (q) { g.act(q.id, p); return; } if (m === 'shop') { G.shop = null; G.mode = 'play'; return; } if (m !== 'play') return;
          if (ABTN && Math.hypot(p[0] - ABTN.x, p[1] - ABTN.y) < ABTN.r) { const [fx, fy] = frontTile(); actAt(fx, fy); return; }
          if (p[0] < g.w * 0.5 && p[1] > g.h * 0.45) { JOY = { id: e.pointerId, ox: p[0], oy: p[1], x: p[0], y: p[1], live: false, t0: performance.now() }; return; }
          worldTap(p); });
        const worldTap = p => { const wx = (p[0] + g.ox) / PSZ + VX, wy = (p[1] + g.oy) / PSZ + VY; let tapNpc = null; for (const id in NPCST) { const n = NPCST[id]; if (!n.inside && Math.abs(wx - n.x) < 9 && wy > n.y - 26 && wy < n.y + 2) tapNpc = id; }
          if (tapNpc) { const n = NPCST[tapNpc]; tapWorld(Math.floor(n.x / TS), Math.floor((n.y - 4) / TS), tapNpc); } else tapWorld(Math.floor(wx / TS), Math.floor(wy / TS)); };
        cv.addEventListener('pointermove', e => { if (JOY && JOY.id === e.pointerId) { const p = ptrPos(cv, e); JOY.x = p[0]; JOY.y = p[1]; if (!JOY.live && Math.hypot(JOY.x - JOY.ox, JOY.y - JOY.oy) > 9) { JOY.live = true; G.flags.joyHint = 1; P.path = null; } } });
        const up = e => { G.holdP = false; if (JOY && JOY.id === e.pointerId) { const j = JOY; JOY = null; if (!j.live && e.type === 'pointerup' && performance.now() - j.t0 < 400 && G.mode === 'play') worldTap([j.ox, j.oy]); } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
        cv.addEventListener('wheel', e => { if (G.mode !== 'play') return; e.preventDefault(); G.sel = (G.sel + (e.deltaY > 0 ? 1 : 9)) % 10; }, { passive: false });
        this.__G = G; this.__P = P; this.__N = NPCST; this.__new = (look, name) => { newGame(look, name); G.mode = 'play'; GROUND = null; CAM.x = P.x; CAM.y = P.y; g.state = 'run'; }; this.__endDay = () => endDay(false); this.__act = (x, y) => actAt(x, y); this.__tap = (x, y) => tapWorld(x, y); this.__step = dt => { stepNPCs(dt); }; this.__talk = id => talkTo(id); this.__scene = (id, k) => playScene(id, NPCS[id].ev[k]); this.__buy = (id, n) => buy(id, n); this.__add = (id, n) => addItem(id, n); this.__fish = (x, y) => startFishing(x, y); this.__load = () => load(); this.__w2s = (wx, wy) => [(wx - VX) * PSZ - g.ox, (wy - VY) * PSZ - g.oy]; this.__save = () => save(); },
      key(e) { const d = e.type === 'keydown', c = e.code, m = G.mode; const dir = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }[c];
        if (dir) { K[dir] = d; return true; } if (c === 'Space' || c === 'KeyE' || c === 'Enter') G.holdK = d; if (!d || e.repeat) return false;
        if (m === 'title') { if (c === 'Enter' || c === 'Space') this.act(hasSave() ? 'cont' : 'new'); return true; } if (m === 'create') { if (c === 'Enter') this.act('begin'); return true; }
        if (m === 'talk') { if (G.dlg && G.dlg.choices && /^Digit[1-4]$/.test(c)) { const o = G.dlg.choices[+c.slice(5) - 1]; if (o) { G.dlg = null; G.mode = 'play'; o.fn(); } return true; } if (c === 'Space' || c === 'KeyE' || c === 'Enter') { if (G.dlg && G.dlg.choices && G.dlg.ch >= (G.dlg.lines[G.dlg.i] || { t: '' }).t.length) return true; talkTap([-1, -1]); } return true; }
        if (m === 'scene') { const cur = G.scene.steps[G.scene.i]; if (cur && cur[0] === '?' && /^Digit[1-4]$/.test(c)) { const k = +c.slice(5) - 1; if (cur[1][k]) sceneChoose(k); return true; } if (c === 'Space' || c === 'KeyE' || c === 'Enter') sceneAdvance(); return true; }
        if (m === 'fish') { if (c === 'Space' || c === 'KeyE' || c === 'Enter') fishTap(); return true; }
        if (m === 'letter') { G.mail.shift(); if (!G.mail.length) { G.mode = 'play'; if (G.after) { const a = G.after; G.after = null; a(); } if (G.afterMail) { G.afterMail = 0; morning(); } } return true; }
        if (m === 'dayend') { if (c === 'Space' || c === 'Enter' || c === 'KeyE') this.act(G.summary && G.summary.morning ? 'wake' : 'sleep'); return true; }
        if (c === 'Escape' || c === 'Tab' || c === 'KeyI' || c === 'KeyB') { if (m === 'play') { this.act('bag'); } else { G.mode = 'play'; G.shop = null; } return true; }
        if (m !== 'play') return false; if (/^Digit[0-9]$/.test(c)) { const n = +c.slice(5); G.sel = n === 0 ? 9 : n - 1; return true; }
        if (c === 'Space' || c === 'KeyE' || c === 'Enter') { const [fx, fy] = frontTile(); actAt(fx, fy); return true; } return false; },
      tick(dt) { this.decay(dt); G.t += dt; const m = G.mode; G.toasts.forEach(x => x.age += dt); G.toasts = G.toasts.filter(x => x.age < 3.4);
        if (m === 'title' || m === 'create') { this.state = 'ready'; return; } this.state = 'run';
        if (m === 'talk' && G.dlg) { const L = G.dlg.lines[G.dlg.i]; if (L) G.dlg.ch = Math.min(L.t.length, G.dlg.ch + dt * 60); }
        if (m === 'scene' && G.scene) { const cur = G.scene.steps[G.scene.i]; if (cur && cur[0] !== '?') G.scene.ch = Math.min(fill(cur[0]).length, G.scene.ch + dt * 55); G.scene.t += dt; }
        if (m === 'dayend' && G.summary) G.summary.t += dt;
        if (m === 'play' || m === 'fish') { G.min += dt * MIN_PER_SEC; if (G.min >= PASS_OUT) { toast('You passed out from exhaustion!'); endDay(true); return; } if (m === 'play') stepPlayer(dt); else stepFishing(dt, G.holdP || G.holdK); stepNPCs(dt); stepAnimals(dt);
          while (G.goal < GOALS.length && GOALS[G.goal].ok(G)) { toast('Goal complete: ' + GOALS[G.goal].t + '  (+150g)', '#3f8a73'); G.gold += 150; G.goal++; sfx(880, 0.1, 0.05, 'triangle'); setTimeout(() => sfx(1320, 0.15, 0.05, 'triangle'), 100); } }
        if (m !== 'title') { CAM.x += (P.x - CAM.x) * Math.min(1, dt * 6); CAM.y += (P.y - 10 - CAM.y) * Math.min(1, dt * 6); }
        ambient(dt, G.t); stepParts(dt); this.score = Math.floor(G.st.earned + Object.keys(G.rel).reduce((a, k) => a + G.rel[k].pts, 0)); this.best = Math.max(this.best, this.score); },
      draw() { const c = this.ctx; if (!this.w || !this.h) return; geomR(this); const t = G.t, m = G.mode;
        if (m === 'title' || m === 'create') { drawTitle(this, c, t); return; }
        drawWorld(this, t); c.imageSmoothingEnabled = false; c.drawImage(LC, -this.ox, -this.oy, LW * PSZ, LH * PSZ);
        if (m === 'scene') { drawScene(this, c, t); return; } if (m === 'dayend') { drawDayEnd(this, c, t); return; }
        if (m === 'fish') { drawFish(this, c, t); return; }
        drawHUD(this, c, t); if (m === 'talk') drawTalk(this, c, t); else if (m === 'shop') drawShop(this, c, t); else if (m === 'bag') drawBag(this, c, t); else if (m === 'letter') drawLetter(this, c, t); }
    }, MIX);
  }

  skin('isle', { bg: ['#ffe6f1', '#cfe8fb'], pat: 'none', fg: '#4a3346', dim: '#8a6aa8', panel: '#fffaf2', pfg: '#4a3346', dark: false, line: '#ff7aa8', lw: 0, r: 14, pal: ['#ff7aa8', '#8fd474', '#9fd6f8', '#c9a8ff'], good: '#3f8a73', bad: '#d0507e', font: 'Nunito,ui-rounded,system-ui,sans-serif', fw: 900, fs: 1, mono: 'Nunito,ui-rounded,system-ui,sans-serif', mw: 800, ms: 0.9, veil: 'rgba(60,30,90,.5)', vfg: '#ffffff', slide: '#3a2a56', sbgc: '#3a2a56', sfg: '#ffffff', sdim: '#ffe0f0', stag: '#ffb3cf', tsize: 24, tfw: 900, tls: '.01em', frame: '' });
  NEW_SLIDES.push(mk(makeIsles(SKINS.isle), 'Petal Isles', SKINS.isle, 'Farm on islands floating above the clouds, fish the cloud sea, and fall for one of six villagers. Gifts, heart events, festivals, dating and marriage.', '#farming #datingsim #cozygames', 24.8e9, 7.9e9, 5.2e9, 'isle'));


