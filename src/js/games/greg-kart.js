  /* ===== Greg Kart: mode-7 style kart racer (inspired by 16-bit kart racers, all original) ===== */
  function makeKart(sk) {
    const TS = 1024, M = TS - 1, RWD = 40, LAPS = 3, NK = 6, TOP = 170, ACC = 115, GRIP = 5.2, KW = 34, STEP = 6;
    const CREW = [
      { name: 'Greg', body: '#e8343f', hood: '#2b2b33', skin: '#f1c7a0' },
      { name: 'Tasha', body: '#2f7bff', hood: '#ffcf33', skin: '#8d5a3b' },
      { name: 'Marco', body: '#18b06a', hood: '#f4f4f4', skin: '#e0ac80' },
      { name: 'Priya', body: '#a24cf0', hood: '#ff8fc8', skin: '#c98f5f' },
      { name: 'Dave', body: '#ff8a1e', hood: '#3b3b7a', skin: '#f7d7b5' },
      { name: 'Mia', body: '#13b8c9', hood: '#ffffff', skin: '#f2c9a0' }
    ];
    const PTS = [15, 12, 10, 8, 6, 4], ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
    const wrapA = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
    const hx2 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const shade = (h, k) => { const a = hx2(h); return 'rgb(' + a.map(v => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k))).join(',') + ')'; };
    const pack = (r, g, b) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    const mkCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

    /* --- one circuit per season: closed Catmull-Rom loops, resampled every STEP texels --- */
    const TRACKS = [
      { id: 'spring', season: 'Spring', name: 'Greg Circuit',
        CP: [[140, 760], [140, 430], [200, 220], [360, 130], [520, 170], [570, 300], [480, 420], [520, 540], [680, 560], [790, 440], [800, 250], [870, 140], [940, 330], [920, 570], [850, 800], [660, 900], [400, 880], [230, 900]],
        LAKES: [[300, 610, 82, 130], [690, 740, 100, 62]], PADS: [[0.205, -12], [0.53, 14], [0.84, -12]],
        th: { g: ['#56b141', '#61bd4b'], out: [[74, 152, 58], [82, 162, 64]], specks: ['#ffffff', '#ffe14d', '#ff9cc8', '#ffffff'], nSpeck: 1400, sand: '#d9b874', curb: ['#f6f6f6', '#e8343f'], road: '#74747c', bank: '#e6cf8e', water: ['#2f7fe0', '#4aa0ff', '#9fd2ff'], ice: false,
          sky: ['#2f6fe0', '#7cc4ff', '#c9ecff'], cloud: '#ffffff', nCloud: 9, hills: [['#7d95c9', 10, 9, 3, 2], ['#3f8f55', 3, 5, 5, 5]], tl: '#2f7a44', haze: '201,236,255', tree: 'pine', bush: 'bush', fx: 'petal', grip: 1, off: 0.42 } },
      { id: 'summer', season: 'Summer', name: 'Sunny Bay',
        CP: [[120, 700], [120, 360], [220, 150], [420, 110], [560, 200], [700, 140], [790, 260], [760, 420], [640, 480], [700, 600], [780, 760], [640, 900], [420, 880], [330, 740], [220, 880]],
        LAKES: [[1150, 512, 300, 700], [395, 470, 95, 110]], PADS: [[0.16, 12], [0.47, -12], [0.78, 0]],
        th: { g: ['#eed9a0', '#f3e1ad'], out: [[40, 140, 210], [46, 150, 218]], specks: ['#ffffff', '#e0b878', '#f7a6a0', '#d9c08a'], nSpeck: 700, sand: '#fff3cf', curb: ['#ffffff', '#2f8bff'], road: '#85858f', bank: '#fff6da', water: ['#1f8fd6', '#38b7e8', '#c8f3ff'], ice: false,
          sky: ['#1590f0', '#6fd2ff', '#e4fbff'], cloud: '#ffffff', nCloud: 4, hills: [['#2a8fd0', 3, 1, 2, 1], ['#4fae6a', 2, 7, 2, 9]], tl: null, haze: '228,250,255', tree: 'palm', bush: 'umbrella', fx: 'none', grip: 1, off: 0.5 } },
      { id: 'autumn', season: 'Autumn', name: 'Maple Hollow',
        CP: [[150, 850], [110, 560], [180, 330], [120, 160], [300, 90], [460, 200], [420, 380], [600, 420], [720, 260], [880, 170], [930, 380], [820, 560], [900, 760], [760, 920], [520, 820], [380, 930]],
        LAKES: [[300, 600, 85, 100], [650, 650, 75, 62]], PADS: [[0.12, -12], [0.5, 12], [0.8, -12]],
        th: { g: ['#8c9a3c', '#97a444'], out: [[112, 120, 46], [120, 128, 52]], specks: ['#e8541f', '#ffb02e', '#c8322a', '#9a5a1f', '#ffd24a'], nSpeck: 3200, sand: '#c9a066', curb: ['#f6f6f6', '#ff7a1a'], road: '#6a6670', bank: '#c9a066', water: ['#2a4f8a', '#3b6aa8', '#8fb0e0'], ice: false,
          sky: ['#3b2a6b', '#c45a7a', '#ffb36b'], cloud: '#ffcfb0', nCloud: 6, hills: [['#5a3f7a', 10, 9, 3, 2], ['#7a4a3a', 3, 5, 5, 5]], tl: '#b8561f', haze: '255,196,150', tree: 'maple', bush: 'pumpkin', fx: 'leaf', grip: 1, off: 0.42 } },
      { id: 'winter', season: 'Winter', name: 'Frost Peak',
        CP: [[160, 800], [160, 500], [260, 300], [200, 140], [400, 100], [520, 260], [680, 140], [860, 180], [900, 380], [740, 460], [880, 640], [860, 860], [620, 900], [520, 700], [360, 880]],
        LAKES: [[420, 510, 110, 85]], PADS: [[0.14, 12], [0.5, -12], [0.83, 12]],
        th: { g: ['#e8f1fa', '#f4f8fd'], out: [[214, 226, 240], [226, 236, 248]], specks: ['#cfe0f2', '#ffffff', '#b8cde4'], nSpeck: 1200, sand: '#cfdcea', curb: ['#ffffff', '#2f6fe0'], road: '#7c8290', bank: '#ffffff', water: ['#8fcbe8', '#b4e2f6', '#ffffff'], ice: true,
          sky: ['#5d8fd6', '#a9cdf2', '#eef6ff'], cloud: '#ffffff', nCloud: 7, hills: [['#c9d8ee', 14, 14, 3, 2], ['#f4f8ff', 5, 8, 4, 7]], tl: '#4f6e7e', haze: '238,246,255', tree: 'snowpine', bush: 'snowman', fx: 'snow', grip: 0.85, off: 0.45 } }
    ];
    const buildCL = CP => {
      const n = CP.length, dense = [];
      const cr = (a, b, c, d, t, k) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * b[k] + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t3); };
      for (let i = 0; i < n; i++) { const a = CP[(i - 1 + n) % n], b = CP[i], c = CP[(i + 1) % n], d = CP[(i + 2) % n]; for (let k = 0; k < 30; k++) dense.push([cr(a, b, c, d, k / 30, 0), cr(a, b, c, d, k / 30, 1)]); }
      const out = [dense[0].slice()]; let need = STEP;
      for (let i = 1; i <= dense.length; i++) {
        const a = dense[i - 1], b = dense[i % dense.length];
        let seg = Math.hypot(b[0] - a[0], b[1] - a[1]), t0 = 0;
        while (seg - t0 >= need) { t0 += need; const f = t0 / seg; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); need = STEP; }
        need -= (seg - t0);
      }
      if (Math.hypot(out[out.length - 1][0] - out[0][0], out[out.length - 1][1] - out[0][1]) < STEP * 0.6) out.pop();
      const N = out.length; out.forEach((p, i) => { const a = out[(i - 1 + N) % N], b = out[(i + 1) % N]; p[2] = Math.atan2(b[1] - a[1], b[0] - a[0]); });
      return out;
    };
    let TR = null, CL = null, NC = 0, PADS = [];
    const atIdx = (f, lat) => { const p = CL[((Math.floor(f) % NC) + NC) % NC]; return [p[0] - Math.sin(p[2]) * lat, p[1] + Math.cos(p[2]) * lat, p[2]]; };
    const loadTrack = ti => {
      TR = TRACKS[ti]; if (!TR.CL) TR.CL = buildCL(TR.CP); CL = TR.CL; NC = CL.length;
      if (!TR.pads) TR.pads = TR.PADS.map(q => { const i = Math.floor(q[0] * NC), p = atIdx(i, q[1]); return { i, x: p[0], y: p[1], a: p[2] }; });
      PADS = TR.pads;
    };
    const SEASON = (() => { const m = new Date().getMonth(); return m === 11 || m < 2 ? 3 : m < 5 ? 0 : m < 8 ? 1 : 2; })();
    loadTrack(SEASON);

    /* --- pixel sprites --- */
    const kartSprite = (cr, th) => {
      const cv = mkCv(40, 34), x = cv.getContext('2d'), cs = Math.cos(th), sn = Math.sin(th);
      const P = (f, r, u) => [20 + (r * cs + f * sn) * 1.25, 27 - u * 1.15 - (f * cs - r * sn) * 0.42];
      const dep = (f, r) => f * cs - r * sn;
      const poly = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach((p, i) => { const q = P(p[0], p[1], p[2]); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); x.fill(); };
      const wheel = w => { const q = P(w[0], w[1], 2.2), ww = 3 + Math.abs(sn) * 3, hh = w[0] < 0 ? 6 : 5; x.fillStyle = '#16161a'; x.fillRect(Math.round(q[0] - ww / 2), Math.round(q[1] - hh / 2), Math.round(ww), hh); x.fillStyle = '#6b6b75'; x.fillRect(Math.round(q[0] - 1), Math.round(q[1] - 1), 2, 2); };
      const W4 = [[-6, -6.5], [-6, 6.5], [6.5, -6], [6.5, 6]].map(w => ({ w, d: dep(w[0], w[1]) }));
      W4.filter(o => o.d > 0).sort((a, b) => b.d - a.d).forEach(o => wheel(o.w));
      const shape = u => [[-9, -6, u], [-9, 6, u], [4, 6.5, u], [11, 3.5, u], [11, -3.5, u], [4, -6.5, u]];
      poly(shape(1.6), shade(cr.body, -0.45)); poly(shape(3.4), cr.body);
      poly([[4, -3, 3.6], [4, 3, 3.6], [10, 2, 3.6], [10, -2, 3.6]], shade(cr.body, 0.3));
      poly([[-9.5, -6.5, 6.2], [-9.5, 6.5, 6.2], [-7.5, 6.5, 6.2], [-7.5, -6.5, 6.2]], '#2a2a30');
      if (cs > 0.3) { x.fillStyle = '#9aa0aa'; [-2.5, 2.5].forEach(r => { const q = P(-10, r, 3.2); x.fillRect(Math.round(q[0] - 1), Math.round(q[1] - 1), 2, 2); }); }
      const tb = P(-2, 0, 8.5); x.fillStyle = cr.hood; x.beginPath(); x.ellipse(tb[0], tb[1], 4.6, 3.6, 0, 0, TAU); x.fill();
      const hd = P(-1.5, 0, 14), front = -cs, side = sn;
      x.fillStyle = cr.hood; x.beginPath(); x.arc(hd[0], hd[1], 4, 0, TAU); x.fill();
      if (front > -0.35) {
        const fx = hd[0] + side * 1.6 * (1 - Math.max(0, front)), fy = hd[1] + 0.6, fr = front > 0.35 ? 2.9 : 2.3;
        x.fillStyle = cr.skin; x.beginPath(); x.arc(fx, fy, fr, 0, TAU); x.fill();
        x.fillStyle = '#141414';
        if (front > 0.35) { x.fillRect(Math.round(fx - 1.6), Math.round(fy - 0.8), 1, 2); x.fillRect(Math.round(fx + 0.8), Math.round(fy - 0.8), 1, 2); }
        else x.fillRect(Math.round(fx + side * 0.9), Math.round(fy - 0.8), 1, 2);
      }
      W4.filter(o => o.d <= 0).sort((a, b) => b.d - a.d).forEach(o => wheel(o.w));
      return cv;
    };
    const treeSprite = snow => {
      const cv = mkCv(26, 40), x = cv.getContext('2d');
      x.fillStyle = '#6b4224'; x.fillRect(11, 31, 4, 9);
      const tiers = [[31, 13], [24, 11], [17, 8], [10, 5]];
      tiers.forEach(([y, hw], i) => { for (let r = 0; r < 11; r++) { const ww = Math.round(hw * (r + 2) / 12); x.fillStyle = r < 3 ? '#2f8a3a' : '#1f6b2c'; x.fillRect(13 - ww, y - 11 + r, ww, 1); x.fillStyle = r < 3 ? '#1f6b2c' : '#145021'; x.fillRect(13, y - 11 + r, ww, 1); } });
      x.fillStyle = '#5fc36a'; x.fillRect(12, 1, 1, 3);
      if (snow) { x.fillStyle = '#ffffff'; tiers.forEach(([y, hw]) => { for (let r = 0; r < 4; r++) { const ww = Math.round(hw * (r + 2) / 12); x.fillRect(13 - ww, y - 11 + r, ww * 2, 1); } x.fillRect(13 - hw + 1, y - 1, 3, 1); x.fillRect(13 + hw - 4, y - 1, 3, 1); }); x.fillStyle = '#dce9f7'; x.fillRect(13, 23, 6, 1); x.fillRect(13, 16, 5, 1); }
      return cv;
    };
    const palmSprite = () => {
      const cv = mkCv(34, 44), x = cv.getContext('2d');
      for (let i = 0; i < 26; i++) { const tx = 15 + Math.round(Math.sin(i / 26 * 1.6) * 4); x.fillStyle = i % 4 < 2 ? '#9a6a3a' : '#7d5230'; x.fillRect(tx, 43 - i, 4, 1); }
      const top = [20, 16]; x.fillStyle = '#5b3a1e'; x.fillRect(17, 15, 3, 3); x.fillRect(21, 16, 3, 3);
      [[-1, -0.2], [-0.8, 0.5], [0.8, 0.5], [1, -0.2], [0.1, -1], [-0.45, 0.9], [0.45, 0.9]].forEach(([dx, dy], k) => {
        for (let i = 0; i < 13; i++) { const px = top[0] + dx * i, py = top[1] + dy * i * 0.7 + i * i * 0.045; x.fillStyle = k % 2 ? '#2f9a3a' : '#3fbf4a'; x.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 2); x.fillStyle = '#1f7a2c'; if (i % 2) x.fillRect(Math.round(px + dy), Math.round(py + 1), 1, 2); }
      });
      return cv;
    };
    const umbrellaSprite = v => {
      const cv = mkCv(24, 26), x = cv.getContext('2d'), cols = [['#ff4f6d', '#ffffff'], ['#2f8bff', '#ffe14d'], ['#18b06a', '#ffffff']][v % 3];
      x.fillStyle = v % 2 ? '#ff9a3c' : '#5ad1ff'; x.fillRect(4, 22, 16, 4);
      x.fillStyle = '#e8e8e8'; x.fillRect(11, 8, 2, 16);
      for (let r = 0; r < 8; r++) { const ww = Math.round(Math.sqrt(1 - ((7 - r) / 8) ** 2) * 11); for (let i = -ww; i < ww; i++) { x.fillStyle = cols[(Math.floor((i + 12) / 3)) & 1]; x.fillRect(12 + i, 2 + r, 1, 1); } }
      return cv;
    };
    const mapleSprite = v => {
      const pal = [['#e8541f', '#c43a17', '#ff8a3c'], ['#ffb02e', '#e08a12', '#ffd25a'], ['#c8322a', '#9a2220', '#ef5a3a']][v % 3];
      const cv = mkCv(32, 40), x = cv.getContext('2d'), r = mulberry(v * 13 + 5);
      x.fillStyle = '#5a3820'; x.fillRect(14, 22, 4, 18); x.fillRect(10, 24, 4, 2); x.fillRect(18, 26, 4, 2);
      for (let k = 0; k < 9; k++) { const cx = 16 + (r() - 0.5) * 16, cy = 14 + (r() - 0.5) * 14, rad = 6 + r() * 4; x.fillStyle = pal[k < 3 ? 1 : k < 7 ? 0 : 2]; x.beginPath(); x.arc(cx, cy, rad, 0, TAU); x.fill(); }
      x.fillStyle = pal[2]; for (let k = 0; k < 10; k++) x.fillRect(Math.round(6 + r() * 20), Math.round(5 + r() * 18), 2, 2);
      return cv;
    };
    const pumpkinSprite = v => {
      const cv = mkCv(18, 15), x = cv.getContext('2d');
      x.fillStyle = '#c95a0e'; x.beginPath(); x.ellipse(9, 9, 8.5, 6, 0, 0, TAU); x.fill();
      x.fillStyle = '#ff8a1e'; [[5, 9, 3.5], [13, 9, 3.5], [9, 9, 3.6]].forEach(([cx, cy, rx]) => { x.beginPath(); x.ellipse(cx, cy, rx, 5.6, 0, 0, TAU); x.fill(); });
      x.fillStyle = '#4a7a22'; x.fillRect(8, 1, 2, 3);
      if (v % 2) { x.fillStyle = '#ffe14d'; x.fillRect(5, 7, 2, 2); x.fillRect(11, 7, 2, 2); x.fillRect(6, 11, 6, 1); x.fillRect(7, 12, 1, 1); x.fillRect(10, 12, 1, 1); }
      return cv;
    };
    const snowmanSprite = () => {
      const cv = mkCv(18, 28), x = cv.getContext('2d');
      [[9, 21, 6.5], [9, 12, 5], [9, 5.5, 3.6]].forEach(([cx, cy, r]) => { x.fillStyle = '#c9d8ea'; x.beginPath(); x.arc(cx + 0.6, cy + 0.6, r, 0, TAU); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); });
      x.fillStyle = '#222'; x.fillRect(5, 1, 8, 2); x.fillRect(6, -2, 6, 3); x.fillRect(7, 5, 1, 1); x.fillRect(10, 5, 1, 1); x.fillRect(9, 11, 1, 1); x.fillRect(9, 14, 1, 1);
      x.fillStyle = '#ff7a1a'; x.fillRect(9, 6, 3, 1); x.fillStyle = '#e8343f'; x.fillRect(5, 8, 8, 2); x.fillRect(11, 10, 2, 3);
      return cv;
    };
    const bushSprite = () => {
      const cv = mkCv(24, 16), x = cv.getContext('2d');
      [[8, 9, 7, '#2a8a3a'], [16, 9, 7, '#237a33'], [12, 6, 6, '#36a548']].forEach(([cx, cy, r, c]) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); });
      x.fillStyle = '#ff6fa8'; x.fillRect(7, 6, 2, 2); x.fillRect(15, 4, 2, 2); x.fillRect(12, 10, 2, 2);
      return cv;
    };
    const coinSprite = () => { const cv = mkCv(12, 12), x = cv.getContext('2d'); x.fillStyle = '#c47d00'; x.beginPath(); x.arc(6, 6, 6, 0, TAU); x.fill(); x.fillStyle = '#ffcf2e'; x.beginPath(); x.arc(6, 6, 4.6, 0, TAU); x.fill(); x.fillStyle = '#fff6b0'; x.fillRect(4, 3, 2, 5); return cv; };
    const boxSprite = () => {
      const cv = mkCv(16, 16), x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 16, 16);
      ['#ff4f6d', '#ffb300', '#3ad16b', '#2f8bff', '#a45cf0'].forEach((c, i) => g.addColorStop(i / 4, c));
      x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(0, 0, 16, 16); x.fillStyle = g; x.fillRect(1, 1, 14, 14);
      x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(2, 2, 12, 3);
      x.fillStyle = '#ffffff'; x.font = 'bold 11px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 8, 9);
      return cv;
    };
    /* --- pixel-art items: each one shows what it does --- */
    const pix = (rows, pal) => { const cv = mkCv(rows[0].length, rows.length), x = cv.getContext('2d'); rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const col = pal[r[i]]; if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); } } }); return cv; };
    const ROCKET = ['................', '................', '....kkk.........', '....krRk........', '....krrRkkkkk...', '..o.kkpppppppkk.', '.oyOkrrrrkkrrrrk', 'oyyykrrrkbbkrrrk', 'oyyykrrrkbbkrrrk', '.oyOkrrrrkkrrrrk', '..o.kkRRRRRRRkk.', '....krrRkkkkk...', '....krRk........', '....kkk.........', '................', '................'];
    const PAPER = ['................', '................', '................', '........kkkk....', '......kkwwwgk...', '.....kwwgwwwwk..', 'ss..kwwwwgwgwwk.', '....kwgwwwwwgwk.', 'sss.kwwwgwwwwgk.', '....kgwwwwgwwwk.', 'ss..kwwgwwwwgwk.', '.....kwwwgwwgk..', '......kkgwwwk...', '........kkkk....', '................', '................'];
    const OIL = ['................', '................', '................', '....kkkkkk......', '..kkKKKKKKkk....', '.kKKKKmKKKKKk...', 'kKKcKKKKKKKKKk..', 'kKKKKKKKKKKKKKk.', 'kKKKKKKKKKKmKKk.', '.kKKKKKKKKKKKKk.', '.kKKmKKKKKKKKk..', '..kKKKKKKKKKk...', '...kkKKKKKkk....', '.....kkkkk......', '................', '................'];
    const IPAL = { k: '#14121c', r: '#e8343f', R: '#9a1f28', p: '#ff8a96', b: '#39d0ff', y: '#ffe14d', o: '#ff8a1e', O: '#ff4f1f', w: '#ffffff', g: '#9aa0aa', s: '#7fe0ff', K: '#2a2633', m: '#c46cff', c: '#3ad1d1' };
    const oilSprite = () => { const cv = pix(OIL, IPAL), x = cv.getContext('2d'); x.fillStyle = '#e6e6f2'; for (let t = 0.6; t < 11; t += 0.22) { const r = t * 0.52; x.fillRect(Math.round(7.5 + Math.cos(t) * r), Math.round(8.2 + Math.sin(t) * r * 0.62), 1, 1); } return cv; };
    const ballSprite = () => pix(PAPER.map(r => r.replace(/s/g, '.')), IPAL);
    const ITEMS = { boost: ['TURBO ROCKET', 'speed boost'], ball: ['PAPER BALL', 'throw it ahead'], puddle: ['OIL SLICK', 'drop it behind'] };

    /* --- SNES-style pixel menus: a 5x7 bitmap font, blue RPG-style windows, blinking cursor --- */
    const KF = {"A": "01110100011000111111100011000110001", "B": "11110100011000111110100011000111110", "C": "01110100011000010000100001000101110", "D": "11110100011000110001100011000111110", "E": "11111100001000011110100001000011111", "F": "11111100001000011110100001000010000", "G": "01110100011000010111100011000101111", "H": "10001100011000111111100011000110001", "I": "01110001000010000100001000010001110", "J": "00111000100001000010000101001001100", "K": "10001100101010011000101001001010001", "L": "10000100001000010000100001000011111", "M": "10001110111010110101100011000110001", "N": "10001100011100110101100111000110001", "O": "01110100011000110001100011000101110", "P": "11110100011000111110100001000010000", "Q": "01110100011000110001101011001001101", "R": "11110100011000111110101001001010001", "S": "01111100001000001110000010000111110", "T": "11111001000010000100001000010000100", "U": "10001100011000110001100011000101110", "V": "10001100011000110001100010101000100", "W": "10001100011000110101101011010101010", "X": "10001100010101000100010101000110001", "Y": "10001100010101000100001000010000100", "Z": "11111000010001000100010001000011111", "0": "01110100011001110101110011000101110", "1": "00100011000010000100001000010001110", "2": "01110100010000100010001000100011111", "3": "11111000100010000010000011000101110", "4": "00010001100101010010111110001000010", "5": "11111100001111000001000011000101110", "6": "00110010001000011110100011000101110", "7": "11111000010001000100010000100001000", "8": "01110100011000101110100011000101110", "9": "01110100011000101111000010001001100", ".": "00000000000000000000000000110001100", ":": "00000011000110000000011000110000000", "'": "00100001000100000000000000000000000", "\"": "01010010101010000000000000000000000", "-": "00000000000000011111000000000000000", "!": "00100001000010000100001000000000100", "?": "01110100010000100010001000000000100", "+": "00000001000010011111001000010000000", "/": "00001000010001000100010001000010000", "(": "00010001000100001000010000010000010", ")": "01000001000001000010000100010001000", "·": "00000000000000001100011000000000000", "<": "00001000110011101111001110001100001", ">": "10000110001110011110111001100010000", "{": "00000001000111011111000000000000000", "}": "00000000000000011111011100010000000", "#": "01010111110101001010010101111101010", "&": "01100100101010001000101011001001101", ",": "00000000000000000000011000010001000"};
    const NAVY = '#14143a', KFC = new Map();
    const ptx = (str, s, cols, ol, sh) => {
      str = String(str).toUpperCase(); ol = ol === undefined ? NAVY : ol; sh = sh === undefined ? 'rgba(6,6,28,.6)' : sh;
      const key = str + '|' + s + '|' + cols + '|' + ol + '|' + sh; let cv = KFC.get(key); if (cv) return cv;
      if (KFC.size > 400) KFC.clear();
      const n = str.length; cv = mkCv(Math.max(4, n * 6 * s + 4), 7 * s + 5); const x = cv.getContext('2d');
      const each = f => { for (let i = 0; i < n; i++) { const g = KF[str[i]]; if (!g) continue; for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) if (g.charCodeAt(r * 5 + q) === 49) f(1 + (i * 6 + q) * s, 1 + r * s, r); } };
      if (sh) { x.fillStyle = sh; each((px, py) => x.fillRect(px, py + 1, s + 2, s + 2)); }
      if (ol) { x.fillStyle = ol; each((px, py) => x.fillRect(px - 1, py - 1, s + 2, s + 2)); }
      each((px, py, r) => { x.fillStyle = Array.isArray(cols) ? cols[r] : cols; x.fillRect(px, py, s, s); });
      KFC.set(key, cv); return cv;
    };
    const ptw = (str, s) => String(str).length * 6 * s - s;
    /* draw text: al 'l' | 'c' | 'r' (x is the left / centre / right edge of the letters) */
    const put = (x, str, X, Y, s, cols, al, ol, sh) => { const cv = ptx(str, s, cols, ol, sh), w = ptw(str, s); x.drawImage(cv, Math.round(al === 'c' ? X - w / 2 : al === 'r' ? X - w : X) - 1, Math.round(Y) - 1); };
    const win = (x, X, Y, w, h, sel) => {
      X = Math.round(X); Y = Math.round(Y); w = Math.round(w); h = Math.round(h);
      x.fillStyle = NAVY; x.fillRect(X + 1, Y, w - 2, h); x.fillRect(X, Y + 1, w, h - 2);
      x.fillStyle = sel ? '#ffe14d' : '#f4f4ff'; x.fillRect(X + 1, Y + 1, w - 2, h - 2);
      x.fillStyle = sel ? '#e0880f' : '#8c98d8'; x.fillRect(X + 2, Y + 2, w - 4, h - 4);
      const B = sel ? ['#6878ff', '#5464f2', '#4252e0', '#3442c8'] : ['#3a48c8', '#303cb2', '#27329c', '#1e2886'], ih = h - 6;
      for (let i = 0; i < 4; i++) { const y0 = Math.floor(ih * i / 4), y1 = Math.floor(ih * (i + 1) / 4); x.fillStyle = B[i]; x.fillRect(X + 3, Y + 3 + y0, w - 6, y1 - y0); }
      x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(X + 3, Y + 3, w - 6, 1);
    };
    const twinkle = (x, X, Y, a) => { if (a <= 0) return; x.globalAlpha = Math.min(1, a); x.fillStyle = '#ffffff'; x.fillRect(X, Y - 2, 1, 5); x.fillRect(X - 2, Y, 5, 1); x.fillStyle = '#fff7b0'; x.fillRect(X, Y, 1, 1); x.globalAlpha = 1; };
    const fmtT = t => { t = Math.max(0, t); const m = Math.floor(t / 60), s = t - m * 60; return m + "'" + (s < 10 ? '0' : '') + s.toFixed(2).replace('.', '"'); };
    const GOLD = ['#fffbd0', '#fff3a0', '#ffe14d', '#ffd02e', '#ffb000', '#f09000', '#d87400'];
    const PINK = ['#ffe0e8', '#ffa8bc', '#ff6f8a', '#ff4f6d', '#ec2a48', '#cc1a36', '#a8102a'];
    const PLACECOL = [GOLD, ['#ffffff', '#f2f6ff', '#e0e6f0', '#cdd6e4', '#b8c2d4', '#a2adc2', '#8c98b0'], ['#ffe2c4', '#f8c494', '#e8a066', '#e09a5a', '#c87a3a', '#ad6230', '#8f4e24'], '#ffffff', '#ffffff', '#ffffff'];
    const SEASONCOL = { spring: '#ff9cc8', summer: '#7fe0ff', autumn: '#ff9a4c', winter: '#e6f4ff' };

    return Object.assign({
      sk, hold: true, noVeil: true, title: 'Greg Kart', how: 'Steer and grab items. Hold a hard turn to charge a mini-turbo.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], t: 0, keys: {}, touches: null, karts: [], boxes: [], coins: [], haz: [], trees: [],
      ensure() {
        if (!this.KS) { this.KS = CREW.map(c => { const a = []; for (let i = 0; i < 16; i++) a.push(kartSprite(c, i / 16 * TAU)); return a; }); this.CB = { coin: coinSprite(), box: boxSprite(), ball: ballSprite(), oil: oilSprite() }; this.IC = { boost: pix(ROCKET, IPAL), ball: pix(PAPER, IPAL), puddle: oilSprite() }; }
        if (!TR.tex) this.buildTrack();
        this.tex = TR.tex; this.surf = TR.surf; this.trees = TR.trees; this.mini = TR.mini;
        this.SPR = { k: this.KS, coin: this.CB.coin, box: this.CB.box, ball: this.CB.ball, tree: TR.spr.tree, bush: TR.spr.bush, tw: TR.spr.tw, bw: TR.spr.bw };
        this.fxp = null; this.layout();
      },
      buildTrack() {
        const th = TR.th;
        /* colour texture */
        const cv = mkCv(TS, TS), x = cv.getContext('2d');
        for (let j = 0; j < TS; j += 16) for (let i = 0; i < TS; i += 16) { x.fillStyle = th.g[((i ^ j) & 16) ? 0 : 1]; x.fillRect(i, j, 16, 16); }
        for (let k = 0; k < th.nSpeck; k++) { x.fillStyle = th.specks[k % th.specks.length]; x.fillRect(Math.floor(Math.random() * TS), Math.floor(Math.random() * TS), th.fx === 'leaf' ? 3 : 2, 2); }
        const LAKES = TR.LAKES;
        LAKES.forEach(([cx, cy, rx, ry]) => {
          x.fillStyle = th.bank; x.beginPath(); x.ellipse(cx, cy, rx + 12, ry + 12, 0, 0, TAU); x.fill();
          x.fillStyle = th.water[0]; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill();
          x.fillStyle = th.water[1]; x.beginPath(); x.ellipse(cx, cy, rx - 14, ry - 14, 0, 0, TAU); x.fill();
          x.fillStyle = th.water[2]; for (let k = 0; k < Math.min(60, rx * ry / 500); k++) { const a = rand(0, TAU), d = Math.sqrt(Math.random()) * 0.75; if (th.ice) { x.fillRect(Math.round(cx + Math.cos(a) * rx * d), Math.round(cy + Math.sin(a) * ry * d), Math.round(rand(6, 18)), 1); x.fillRect(Math.round(cx + Math.cos(a) * rx * d) + 4, Math.round(cy + Math.sin(a) * ry * d) + 1, 1, 4); } else x.fillRect(Math.round(cx + Math.cos(a) * rx * d), Math.round(cy + Math.sin(a) * ry * d), 8, 2); }
        });
        const path = c => { c.beginPath(); CL.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
        x.lineJoin = 'round'; x.lineCap = 'round';
        path(x); x.strokeStyle = th.sand; x.lineWidth = RWD * 2 + 36; x.stroke();
        path(x); x.strokeStyle = th.curb[0]; x.lineWidth = RWD * 2 + 10; x.stroke();
        path(x); x.strokeStyle = th.curb[1]; x.setLineDash([12, 12]); x.stroke(); x.setLineDash([]);
        path(x); x.strokeStyle = th.road; x.lineWidth = RWD * 2; x.stroke();
        /* start line */
        { const p = CL[0]; x.save(); x.translate(p[0], p[1]); x.rotate(p[2]); for (let r = -RWD; r < RWD; r += 6) for (let k = 0; k < 2; k++) { x.fillStyle = ((r / 6 + k) & 1) ? '#111' : '#fff'; x.fillRect(-6 + k * 6, r, 6, 6); } x.restore(); }
        /* grid boxes */
        x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 2;
        for (let g = 0; g < NK; g++) { const p = atIdx(NC - 4 - Math.floor(g / 2) * 5, (g % 2 ? 1 : -1) * 15); x.save(); x.translate(p[0], p[1]); x.rotate(p[2]); x.beginPath(); x.moveTo(10, -9); x.lineTo(14, -9); x.lineTo(14, 9); x.lineTo(10, 9); x.stroke(); x.restore(); }
        /* boost pads */
        PADS.forEach(p => { x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = '#ff7a1a'; x.fillRect(-16, -13, 32, 26); x.fillStyle = '#ffe14d'; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(-12 + k * 9, -10); x.lineTo(-5 + k * 9, 0); x.lineTo(-12 + k * 9, 10); x.lineTo(-8 + k * 9, 10); x.lineTo(-1 + k * 9, 0); x.lineTo(-8 + k * 9, -10); x.closePath(); x.fill(); } x.restore(); });
        /* barrier round the edge */
        for (let i = 0; i < TS; i += 16) { const c = (i / 16) & 1 ? th.curb[1] : th.curb[0]; x.fillStyle = c; x.fillRect(i, 0, 16, 7); x.fillRect(i, TS - 7, 16, 7); x.fillRect(0, i, 7, 16); x.fillRect(TS - 7, i, 7, 16); }
        const id = x.getImageData(0, 0, TS, TS), d = id.data;
        for (let i = 0; i < d.length; i += 4) { const n = ((i * 2654435761) >>> 27) - 16; if (d[i] === d[i + 1] && d[i] > 90 && d[i] < 140) { d[i] += n >> 1; d[i + 1] += n >> 1; d[i + 2] += n >> 1; } else { d[i] += n >> 2; d[i + 1] += n >> 2; d[i + 2] += n >> 2; } }
        TR.tex = new Uint32Array(d.buffer);
        /* surface map: 0 grass, 1 sand, 2 road, 3 water, 4 boost, 5 ice */
        const sv = mkCv(TS, TS), y = sv.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, TS, TS);
        LAKES.forEach(([cx, cy, rx, ry]) => { y.fillStyle = 'rgb(80,0,0)'; y.beginPath(); y.ellipse(cx, cy, rx + 12, ry + 12, 0, 0, TAU); y.fill(); y.fillStyle = th.ice ? 'rgb(120,0,0)' : 'rgb(250,0,0)'; y.beginPath(); y.ellipse(cx, cy, rx - 4, ry - 4, 0, 0, TAU); y.fill(); });
        y.lineJoin = 'round'; path(y); y.strokeStyle = 'rgb(80,0,0)'; y.lineWidth = RWD * 2 + 36; y.stroke(); path(y); y.strokeStyle = 'rgb(160,0,0)'; y.lineWidth = RWD * 2 + 10; y.stroke();
        PADS.forEach(p => { y.save(); y.translate(p.x, p.y); y.rotate(p.a); y.fillStyle = 'rgb(205,0,0)'; y.fillRect(-16, -13, 32, 26); y.restore(); });
        const sd = y.getImageData(0, 0, TS, TS).data, surf = new Uint8Array(TS * TS);
        for (let i = 0; i < surf.length; i++) { const r = sd[i * 4]; surf[i] = r < 40 ? 0 : r < 100 ? 1 : r < 136 ? (th.ice ? 5 : 1) : r < 182 ? 2 : r < 228 ? 4 : 3; }
        TR.surf = surf;
        /* scenery */
        const trees = [], rg = mulberry(9001 + TRACKS.indexOf(TR) * 77), rr2 = (lo, hi) => lo + rg() * (hi - lo); let tries = 0; /* seeded so every phone in an online race has the same trees */
        while (trees.length < 90 && tries++ < 4000) {
          const tx = rr2(24, TS - 24), ty = rr2(24, TS - 24); if (surf[(ty | 0) * TS + (tx | 0)] !== 0) continue;
          let near = 1e9; for (let i = 0; i < NC; i += 3) { const p = CL[i], dd = (p[0] - tx) ** 2 + (p[1] - ty) ** 2; if (dd < near) near = dd; }
          if (near < (RWD + 34) ** 2) continue; if (trees.some(t => (t.x - tx) ** 2 + (t.y - ty) ** 2 < 30 * 30)) continue;
          trees.push({ x: tx, y: ty, b: rg() < (th.bush === 'pumpkin' ? 0.4 : 0.3), v: Math.floor(rg() * 6) });
        }
        TR.trees = trees;
        const mm = mkCv(120, 120), m = mm.getContext('2d'); m.scale(120 / TS, 120 / TS); m.lineJoin = 'round'; path(m); m.strokeStyle = 'rgba(0,0,0,.55)'; m.lineWidth = RWD * 2 + 34; m.stroke(); path(m); m.strokeStyle = '#ffffff'; m.lineWidth = RWD * 2 - 10; m.stroke(); TR.mini = mm;
        const T = th.tree, B = th.bush;
        TR.spr = { tree: T === 'palm' ? [palmSprite()] : T === 'maple' ? [0, 1, 2].map(mapleSprite) : [treeSprite(T === 'snowpine')], bush: B === 'umbrella' ? [0, 1, 2].map(umbrellaSprite) : B === 'pumpkin' ? [0, 1].map(pumpkinSprite) : B === 'snowman' ? [snowmanSprite()] : [bushSprite()], tw: T === 'palm' ? 36 : T === 'maple' ? 34 : 30, bw: B === 'umbrella' ? 24 : B === 'pumpkin' ? 14 : B === 'snowman' ? 17 : 26 };
      },
      layout() {
        const W = this.W, H = this.H; if (!W || !H) return;
        const ps = Math.max(2, Math.round(Math.min(W, H) / 190)); this.ps = ps;
        this.RW = Math.ceil(W / ps); this.RH = Math.ceil(H / ps);
        if (!this.buf || this.buf.width !== this.RW || this.buf.height !== this.RH) { this.buf = mkCv(this.RW, this.RH); this.bx = this.buf.getContext('2d'); this.img = this.bx.createImageData(this.RW, this.RH); this.d32 = new Uint32Array(this.img.data.buffer); }
        const top = this.oy / ps, bot = (this.oy + this.h) / ps, ph = bot - top, pw = this.w / ps;
        this.cxB = (this.ox + this.w / 2) / ps; this.hor = top + ph * (W > H ? 0.3 : 0.27); this.kY = top + ph * 0.86;
        this.F = Math.max(pw * 0.8, ph * (W > H ? 0.75 : 1)); this.D = KW * this.F / ((W > H ? 0.16 : 0.24) * pw); this.Hc = (this.kY - this.hor) * this.D / this.F;
        this.mkSky();
      },
      mkSky() {
        const SW = 512, sh = Math.max(4, Math.floor(this.hor) + 1), cv = mkCv(SW, sh), x = cv.getContext('2d');
        const g = x.createLinearGradient(0, 0, 0, sh); const th = TR.th; g.addColorStop(0, th.sky[0]); g.addColorStop(0.7, th.sky[1]); g.addColorStop(1, th.sky[2]); x.fillStyle = g; x.fillRect(0, 0, SW, sh);
        const r = mulberry(7);
        x.fillStyle = th.cloud; for (let i = 0; i < th.nCloud; i++) { const cx = r() * SW, cy = sh * (0.15 + r() * 0.45), s = 4 + r() * 6; for (let k = 0; k < 4; k++) { x.fillRect(Math.round(cx + (k - 1.5) * s), Math.round(cy - s * (k === 1 || k === 2 ? 0.8 : 0.4)), Math.round(s * 1.4), Math.round(s * (k === 1 || k === 2 ? 1.2 : 0.8))); } }
        const hill = (col, base, amp, f, seed) => { const rr = mulberry(seed); const ph = [rr() * 9, rr() * 9]; x.fillStyle = col; x.beginPath(); x.moveTo(0, sh); for (let i = 0; i <= SW; i += 2) { const t = i / SW * TAU; x.lineTo(i, Math.round(sh - base - amp * (0.6 * Math.sin(t * f + ph[0]) + 0.4 * Math.sin(t * f * 2.7 + ph[1])))); } x.lineTo(SW, sh); x.fill(); };
        th.hills.forEach(q => hill(...q));
        if (TR.id === 'autumn') { x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(SW * 0.3, sh * 0.32, Math.max(3, sh * 0.07), 0, TAU); x.fill(); }
        if (TR.id === 'summer') { x.fillStyle = '#fffbe0'; x.beginPath(); x.arc(SW * 0.62, sh * 0.25, Math.max(3, sh * 0.08), 0, TAU); x.fill(); }
        if (th.tl) { x.fillStyle = th.tl; for (let i = 0; i < SW; i += 7) { const hh = 2 + ((i * 37) % 5); x.fillRect(i, sh - hh, 5, hh); } }
        this.sky = cv;
      },
      reset() {
        if (this.ti == null) this.ti = SEASON; loadTrack(this.ti); if (this.tex !== TR.tex) { this.tex = TR.tex || null; this.surf = TR.surf; this.trees = TR.trees || []; this.mini = TR.mini; if (TR.tex) this.ensure(); }
        this.t = 0; this.cd = 3.4; this.over = false; this.endT = 0; this.fin = []; this.haz = []; this.floats = []; this.keys = {}; this.roll = 0; this.lapT = []; this.lapStart = 0; this.charge = 0; this.sparkT = 0; this.score = 0; this.msgT = 0; this.t0r = 0; this.place = 0; this.order = null;
        const slot = [3, 0, 1, 2, 4, 5];
        this.karts = CREW.map((c, i) => {
          const g = slot[i], p = atIdx(NC - 4 - Math.floor(g / 2) * 5, (g % 2 ? 1 : -1) * 15);
          return { i, c, x: p[0], y: p[1], a: p[2], v: 0, vx: 0, vy: 0, ci: NC - 4 - Math.floor(g / 2) * 5, lap: 0, prog: -10, coins: 0, item: null, itT: 0, boost: 0, spin: 0, spinA: 0, fall: 0, tf: 1, skill: i === 1 ? 1.0 : i ? 0.93 + (i % 5) * 0.012 : 1, chg: 0, lane: rand(-0.4, 0.4), laneT: rand(1, 3), done: false, time: 0, ai: i > 0 };
        });
        this.me = this.karts[0];
        this.boxes = []; [0.12, 0.45, 0.72].forEach(f => [-27, -9, 9, 27].forEach(l => { const p = atIdx(f * NC, l); this.boxes.push({ x: p[0], y: p[1], t: 0 }); }));
        this.coins = []; [0.07, 0.3, 0.62, 0.9].forEach((f, gi) => { for (let k = 0; k < 5; k++) { const p = atIdx(f * NC + k * 3, (gi & 1 ? 16 : -16)); this.coins.push({ x: p[0], y: p[1], t: 0 }); } });
        this.ca = this.me.a; this.cam();
        this.bestLap = this.bests()[TR.id] || 0;
        this.state = 'ready';
      },
      enter() { if (!this.net) this.reset(); },
      bests() { try { const r = localStorage.getItem('gregsnap_kart_v1'); if (!r) return {}; const v = JSON.parse(r); return typeof v === 'number' ? { spring: v } : v || {}; } catch (_) { return {}; } },
      saveBest(t) { this.bestLap = t; try { const b = this.bests(); b[TR.id] = t; localStorage.setItem('gregsnap_kart_v1', JSON.stringify(b)); } catch (_) {} },
      pickTrack(d) { this.ti = (this.ti + d + TRACKS.length) % TRACKS.length; sfx(d > 0 ? 660 : 520, 0.06, 0.05, 'square'); this.reset(); },
      cam() { this.camx = this.me.x - Math.cos(this.ca) * this.D; this.camy = this.me.y - Math.sin(this.ca) * this.D; },
      itemRect() { const z = clamp(Math.min(this.w, this.h) * 0.11, 60, 104); return { x: this.w / 2 - z / 2, y: 10, w: z, h: z }; },
      bind(cv) {
        this.touches = new Map();
        const at = ev => { const r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
        cv.addEventListener('pointerdown', ev => {
          const p = at(ev), r = this.itemRect();
          if (this.state === 'ready' || this.state === 'dead') { this.menuTap(p); return; }
          if (this.state === 'run' && p.x > r.x - 14 && p.x < r.x + r.w + 14 && p.y > r.y - 10 && p.y < r.y + r.h + 14) { this.useItem(this.me); return; }
          this.touches.set(ev.pointerId, p); try { cv.setPointerCapture(ev.pointerId); } catch (_) {}
        });
        cv.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' && (this.state === 'ready' || this.state === 'dead')) this.menuHover(at(ev)); if (this.touches.has(ev.pointerId)) this.touches.set(ev.pointerId, at(ev)); });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => cv.addEventListener(t, ev => this.touches.delete(ev.pointerId)));
      },
      key(e) {
        const down = e.type === 'keydown', k = e.key;
        if (this.state === 'ready' || this.state === 'dead') return this.menuKey(e);
        if (this.state !== 'run') return false;
        if (k === 'ArrowLeft') this.keys.l = down; else if (k === 'ArrowRight') this.keys.r = down; else if (k === 'ArrowDown') this.keys.b = down; else if (k === 'ArrowUp') this.keys.u = down;
        else if (k === ' ' || k === 'x' || k === 'X' || k === 'Enter') { if (down && !e.repeat) this.useItem(this.me); }
        else return false;
        return true;
      },
      placeOf(k) { return this.order ? this.order.indexOf(k) : 0; },
      giveItem(k) {
        const pl = this.placeOf(k), r = Math.random(), pb = 0.2 + pl / (NK - 1) * 0.45;
        const it = r < pb ? 'boost' : r < pb + (1 - pb) * 0.55 ? 'ball' : 'puddle';
        if (k === this.me) { this.roll = 1; this.rollItem = it; sfx(880, 0.05, 0.04, 'square'); } else { k.item = it; k.itT = rand(0.6, 3.5); }
      },
      useItem(k) {
        if (!k.item || k.spin > 0 || k.fall > 0 || this.cd > 0) return;
        const cs = Math.cos(k.a), sn = Math.sin(k.a), mine = k === this.me;
        if (k.item === 'boost') { k.boost = 1.25; if (mine) { sfx(180, 0.45, 0.06, 'sawtooth'); sfx(360, 0.3, 0.04, 'square'); } }
        else if (k.item === 'puddle') { this.addHaz({ k: 'puddle', x: k.x - cs * 18, y: k.y - sn * 18, life: 30 }); if (mine) sfx(240, 0.12, 0.05, 'triangle'); }
        else if (k.item === 'ball') { const sp = Math.max(0, k.v) + 210; this.addHaz({ k: 'ball', x: k.x + cs * 14, y: k.y + sn * 14, vx: cs * sp, vy: sn * sp, life: 3.2, own: k.i, age: 0 }); if (mine) sfx(520, 0.1, 0.05, 'square'); }
        k.item = null;
      },
      hit(k) {
        if (k.spin > 0 || k.fall > 0) return;
        k.spin = 1.15; k.coins = Math.max(0, k.coins - 2); k.boost = 0;
        if (k === this.me) { this.shake = 0.6; this.charge = 0; sfx(320, 0.45, 0.06, 'triangle'); sfx(160, 0.5, 0.05, 'sawtooth'); buzz(60); }
      },
      track(k) {
        let best = 1e18, bi = k.ci;
        for (let o = -14; o <= 24; o++) { const i = (k.ci + o + NC) % NC, p = CL[i], d = (p[0] - k.x) ** 2 + (p[1] - k.y) ** 2; if (d < best) { best = d; bi = i; } }
        if (best > 150 * 150) for (let i = 0; i < NC; i++) { const p = CL[i], d = (p[0] - k.x) ** 2 + (p[1] - k.y) ** 2; if (d < best) { best = d; bi = i; } }
        if (k.ci > NC * 0.75 && bi < NC * 0.25) { k.lap++; this.onLap(k); } else if (k.ci < NC * 0.25 && bi > NC * 0.75) k.lap--;
        k.ci = bi; k.prog = k.lap * NC + bi;
      },
      onLap(k) {
        if (k.lap > LAPS && !k.done) { k.done = true; k.time = this.t; this.fin.push(k); if (k === this.me) this.finishRace(); return; }
        if (k !== this.me || k.lap < 2) { if (k === this.me) this.lapStart = this.t; return; }
        const lt = this.t - this.lapStart; this.lapStart = this.t; this.lapT.push(lt);
        if (!this.bestLap || lt < this.bestLap) this.saveBest(lt);
        this.msg2 = k.lap === LAPS ? 'FINAL LAP' : 'LAP ' + k.lap; this.msgT = 1.6; sfx(660, 0.1, 0.05, 'square'); setTimeout(() => sfx(990, 0.18, 0.05, 'square'), 110);
      },
      finishRace() {
        const lt = this.t - this.lapStart; this.lapT.push(lt); if (!this.bestLap || lt < this.bestLap) this.saveBest(lt);
        this.over = true; this.endT = 0; this.sel = 0; this.place = Math.max(0, this.karts.filter(k => k.done && k !== this.me && k.time <= this.me.time).length); this.me.ai = true; this.me.skill = 0.9;
        this.score = PTS[this.place]; this.best = Math.max(this.best, this.score);
        this.msg2 = 'FINISH!'; this.msgT = 3; try { JING(this.place === 0 ? 'win' : this.place < 3 ? 'start' : 'over'); } catch (_) {}
      },
      drive(k, steer, thr, dt) {
        if (k.fall > 0) { k.fall -= dt; k.v = 0; k.vx = k.vy = 0; if (k.fall <= 0) { const p = atIdx(k.ci, 0); k.x = p[0]; k.y = p[1]; k.a = p[2]; k.coins = Math.max(0, k.coins - 3); } return; }
        const sf = this.surf[((k.y | 0) & M) * TS + ((k.x | 0) & M)];
        let top = TOP * k.tf * (1 + 0.012 * k.coins);
        if (sf === 0) top *= TR.th.off; else if (sf === 1) top *= 0.66;
        if (sf === 4 && k.boost < 0.5) { k.boost = 0.85; if (k === this.me) sfx(220, 0.35, 0.05, 'sawtooth'); }
        if (k.boost > 0) { k.boost -= dt; top = Math.max(top, TOP * 1.42); }
        if (k.spin > 0) { k.spin -= dt; k.spinA += dt * 15; steer = 0; thr = 0; k.v *= Math.pow(0.08, dt); } else k.spinA = 0;
        if (thr > 0) { if (k.v < top) k.v = Math.min(top, k.v + ACC * thr * dt * (k.boost > 0 ? 3 : 1) * (k.v < top * 0.3 ? 1.4 : 1)); else k.v = Math.max(top, k.v - 150 * dt); }
        else if (thr < 0) k.v = Math.max(-45, k.v - 230 * dt);
        else if (k.spin <= 0) k.v *= Math.pow(0.45, dt);
        const sp = clamp(Math.abs(k.v) / 60, 0, 1);
        k.a = wrapA(k.a + steer * 2.4 * sp * dt * (k.v < 0 ? -1 : 1));
        const g = Math.min(1, dt * GRIP * TR.th.grip * (sf === 2 || sf === 4 ? 1 : sf === 5 ? 0.12 : 0.7));
        k.vx += (Math.cos(k.a) * k.v - k.vx) * g; k.vy += (Math.sin(k.a) * k.v - k.vy) * g;
        k.x += k.vx * dt; k.y += k.vy * dt;
        if (k.x < 12 || k.x > TS - 12) { k.x = clamp(k.x, 12, TS - 12); k.vx *= -0.4; k.v *= 0.45; if (k === this.me) sfx(110, 0.1, 0.06); }
        if (k.y < 12 || k.y > TS - 12) { k.y = clamp(k.y, 12, TS - 12); k.vy *= -0.4; k.v *= 0.45; if (k === this.me) sfx(110, 0.1, 0.06); }
        for (const t of this.trees) { const dx = k.x - t.x, dy = k.y - t.y, dd = dx * dx + dy * dy, R = t.b ? 9 : 8; if (dd < R * R && dd > 0.01) { const d = Math.sqrt(dd); k.x = t.x + dx / d * R; k.y = t.y + dy / d * R; k.v *= 0.3; k.vx = dx / d * 40; k.vy = dy / d * 40; if (k === this.me) { sfx(100, 0.12, 0.07); this.shake = 0.3; } } }
        const sf2 = this.surf[((k.y | 0) & M) * TS + ((k.x | 0) & M)];
        if (sf2 === 3) { k.fall = 1.3; k.boost = 0; if (k === this.me) { sfx(300, 0.5, 0.05, 'sine'); sfx(150, 0.6, 0.04, 'sine'); this.charge = 0; } }
        this.track(k);
      },
      ai(k, dt) {
        const look = 7 + Math.floor(Math.max(0, k.v) / 28), t = CL[(k.ci + look) % NC];
        k.laneT -= dt; if (k.laneT <= 0) { k.laneT = rand(1.5, 4); k.lane = rand(-0.55, 0.55); }
        const tx = t[0] - Math.sin(t[2]) * k.lane * RWD, ty = t[1] + Math.cos(t[2]) * k.lane * RWD;
        const da = wrapA(Math.atan2(ty - k.y, tx - k.x) - k.a), steer = clamp(da * 2.8, -1, 1);
        const curv = Math.abs(wrapA(CL[(k.ci + 26) % NC][2] - CL[(k.ci + 4) % NC][2]));
        k.tf = k.skill * (1 - clamp(curv - 0.55, 0, 0.7) * 0.2);
        /* rivals mini-turbo out of corners, same as the player */
        if (k !== this.me && Math.abs(steer) > 0.6 && k.v > TOP * 0.55 && k.spin <= 0 && k.fall <= 0) k.chg += dt;
        else { if (k.chg > 0.6 && k.spin <= 0) k.boost = Math.max(k.boost, k.chg > 1.4 ? 0.7 : 0.4); k.chg = 0; }
        /* catch-up: the further you're ahead, the harder they push; leaders ease off only a little */
        if (!this.over && !this.net && k !== this.me) { const gap = this.me.prog - k.prog; if (gap > 0) k.tf *= 1 + clamp(gap / 350, 0, 0.1); else if (gap < -90) k.tf *= 0.96; }
        if (k.item) { k.itT -= dt; if (k.itT <= 0) { if (k.item !== 'ball' || this.karts.some(o => o !== k && Math.abs(wrapA(Math.atan2(o.y - k.y, o.x - k.x) - k.a)) < 0.25 && (o.x - k.x) ** 2 + (o.y - k.y) ** 2 < 160 * 160) || k.itT < -4) this.useItem(k); } }
        this.drive(k, steer, 1, dt);
      },
      tick(dt) {
        this.decay(dt); this.t += dt;
        if (!this.tex) return;
        if (this.state === 'ready') { this.ca = this.me.a + Math.sin(this.t * 0.6) * 0.5; this.cam(); return; }
        if (this.state === 'dead') { this.dead += dt; if (this.net) { this.step(dt); return; } this.ca += dt * 0.15; this.cam(); return; }
        if (this.state !== 'run') return;
        this.step(dt);
      },
      step(dt) {
        if (this.cd > 0) {
          const before = Math.ceil(this.cd); this.cd -= dt; const after = Math.ceil(this.cd);
          if (after !== before) { if (after > 0) sfx(440, 0.14, 0.06, 'square'); else { sfx(880, 0.35, 0.07, 'square'); this.lapStart = this.t; this.t0r = this.t; } }
          this.cam(); return;
        }
        this.msgT = Math.max(0, this.msgT - dt);
        if (this.roll > 0) { this.roll -= dt; if (this.roll <= 0) { this.me.item = this.rollItem; sfx(1046, 0.12, 0.05, 'square'); } }
        /* player input */
        const me = this.me;
        if (this.spec) { /* watching */ } else if (!this.over) {
          let steer = (this.keys.r ? 1 : 0) - (this.keys.l ? 1 : 0), thr = this.keys.b ? -1 : 1;
          if (this.touches && this.touches.size) { const p = [...this.touches.values()].pop(); steer = clamp((p.x - this.w / 2) / (this.w * 0.24), -1, 1); if (Math.abs(steer) < 0.08) steer = 0; }
          if (Math.abs(steer) > 0.75 && me.v > TOP * 0.55 && me.spin <= 0 && me.fall <= 0) { this.charge += dt; this.sparkT += dt; }
          else { if (Math.abs(steer) < 0.35 && this.charge > 0.75 && me.spin <= 0) { me.boost = Math.max(me.boost, this.charge > 1.6 ? 0.75 : 0.42); sfx(260, 0.3, 0.05, 'sawtooth'); } if (Math.abs(steer) < 0.75) this.charge = 0; }
          this.drive(me, steer, thr, dt);
        } else { this.endT += dt; this.ai(me, dt); }
        this.karts.forEach(k => { if (k.rem) this.follow(k, dt); else if (k !== me) this.ai(k, dt); });
        /* kart bumps */
        for (let i = 0; i < NK; i++) for (let j = i + 1; j < NK; j++) {
          const a = this.karts[i], b = this.karts[j]; if (a.fall > 0 || b.fall > 0 || (a.rem && b.rem)) continue; const dx = b.x - a.x, dy = b.y - a.y, dd = dx * dx + dy * dy;
          if (dd < 13 * 13 && dd > 0.01) { const d = Math.sqrt(dd), push = (13 - d) / 2, nx = dx / d, ny = dy / d, wa = a.rem ? 0 : b.rem ? 2 : 1, wb = b.rem ? 0 : a.rem ? 2 : 1; a.x -= nx * push * wa; a.y -= ny * push * wa; b.x += nx * push * wb; b.y += ny * push * wb; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const va = wa ? 0.6 : 0, vb = wb ? 0.6 : 0; a.vx += nx * rv * va; a.vy += ny * rv * va; b.vx -= nx * rv * vb; b.vy -= ny * rv * vb; } if ((a === me || b === me) && rv < -30) sfx(140, 0.06, 0.05); }
        }
        /* pickups */
        for (const bx of this.boxes) { if (bx.t > 0) { bx.t -= dt; continue; } for (const k of this.karts) { if (k.fall > 0) continue; if ((k.x - bx.x) ** 2 + (k.y - bx.y) ** 2 < 12 * 12) { bx.t = 3; if (!k.rem && !k.item && !(k === me && this.roll > 0)) this.giveItem(k); break; } } }
        for (const cn of this.coins) { if (cn.t > 0) { cn.t -= dt; continue; } for (const k of this.karts) { if ((k.x - cn.x) ** 2 + (k.y - cn.y) ** 2 < 11 * 11) { cn.t = 9; if (!k.rem) k.coins = Math.min(10, k.coins + 1); if (k === me) { sfx(1320, 0.05, 0.04, 'square'); setTimeout(() => sfx(1760, 0.08, 0.035, 'square'), 50); } break; } } }
        /* hazards */
        for (let i = this.haz.length - 1; i >= 0; i--) {
          const h = this.haz[i]; h.life -= dt; let gone = h.life <= 0;
          if (h.k === 'ball') { h.age += dt; h.x += h.vx * dt; h.y += h.vy * dt; if (h.x < 8 || h.x > TS - 8) { h.vx *= -1; h.x = clamp(h.x, 8, TS - 8); } if (h.y < 8 || h.y > TS - 8) { h.vy *= -1; h.y = clamp(h.y, 8, TS - 8); } if (this.trees.some(t => (t.x - h.x) ** 2 + (t.y - h.y) ** 2 < 64)) gone = true; }
          if (!gone) for (const k of this.karts) { if (k.rem || k.fall > 0 || (h.k === 'ball' && k.i === h.own && h.age < 0.4)) continue; if ((k.x - h.x) ** 2 + (k.y - h.y) ** 2 < 11 * 11) { this.hit(k); gone = h.hitK = true; break; } }
          if (gone) { this.haz.splice(i, 1); if (this.net && (this.net.host || h.hitK)) this.hazGone(h); }
        }
        /* standings */
        this.order = this.karts.slice().sort((a, b) => (a.done && b.done) ? a.time - b.time : a.done ? -1 : b.done ? 1 : b.prog - a.prog);
        if (!this.over) { this.score = PTS[this.placeOf(me)]; }
        if (this.net) { if (this.me.done && !this.spec) { this.place = this.order.indexOf(this.me); this.score = PTS[this.place]; } this.netTick(dt); }
        this.ca += wrapA(me.a - this.ca) * Math.min(1, dt * (me.spin > 0 ? 3 : 7)); this.cam();
        if (this.over && this.endT > 3.4 && this.state === 'run') { this.state = 'dead'; this.dead = 0; }
      },
      proj(x, y) {
        const dx = x - this.camx, dy = y - this.camy, cs = Math.cos(this.ca), sn = Math.sin(this.ca), z = dx * cs + dy * sn;
        if (z < 8) return null; const xr = -dx * sn + dy * cs, s = this.F / z;
        return { sx: this.cxB + xr * s, sy: this.hor + this.Hc * s, s, z };
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h;
        if (!this.tex) { if (games[cur] !== this) { c.fillStyle = '#7cc4ff'; c.fillRect(-this.ox, -this.oy, this.W, this.H); return; } this.ensure(); }
        if (!this.buf) this.layout();
        const RW = this.RW, RH = this.RH, bx = this.bx, d32 = this.d32, tex = this.tex, F = this.F, Hc = this.Hc, hor = this.hor, cxB = this.cxB;
        const cs = Math.cos(this.ca), sn = Math.sin(this.ca), cx = this.camx, cy = this.camy, y0 = Math.max(0, Math.floor(hor) + 1);
        const th = TR.th, O0 = pack(...th.out[0]), O1 = pack(...th.out[1]);
        for (let y = y0; y < RH; y++) {
          const z = Hc * F / (y + 0.5 - hor), k = z / F, rx = -sn * k, ry = cs * k;
          let wx = cx + cs * z - rx * cxB, wy = cy + sn * z - ry * cxB, o = y * RW;
          for (let xx = 0; xx < RW; xx++, wx += rx, wy += ry) { const ix = wx | 0, iy = wy | 0; d32[o++] = ((ix | iy) & ~M) ? ((((ix >> 4) ^ (iy >> 4)) & 1) ? O0 : O1) : tex[(iy << 10) | ix]; }
        }
        bx.putImageData(this.img, 0, 0, 0, y0, RW, RH - y0);
        if (y0 > 0) { const SW = this.sky.width, off = ((-this.ca / TAU) * SW * 2 % SW + SW) % SW; for (let xx = -off; xx < RW; xx += SW) bx.drawImage(this.sky, Math.floor(xx), 0); }
        const hz = bx.createLinearGradient(0, y0, 0, y0 + RH * 0.07); hz.addColorStop(0, 'rgba(' + th.haze + ',.85)'); hz.addColorStop(1, 'rgba(' + th.haze + ',0)'); bx.fillStyle = hz; bx.fillRect(0, y0, RW, RH * 0.07);
        /* sprites, far to near */
        const L = [], S = this.SPR, me = this.me;
        this.trees.forEach(t => { const p = this.proj(t.x, t.y); if (p && p.sx > -60 && p.sx < RW + 60) L.push({ p, f: 't', o: t }); });
        this.coins.forEach(o => { if (o.t > 0) return; const p = this.proj(o.x, o.y); if (p && p.z < 700) L.push({ p, f: 'c', o }); });
        this.boxes.forEach(o => { if (o.t > 0) return; const p = this.proj(o.x, o.y); if (p && p.z < 900) L.push({ p, f: 'b', o }); });
        this.haz.forEach(o => { const p = this.proj(o.x, o.y); if (p) L.push({ p, f: o.k, o }); });
        this.karts.forEach(o => { const p = this.proj(o.x, o.y); if (p) L.push({ p, f: 'k', o }); });
        L.sort((a, b) => b.p.z - a.p.z); this.tags = [];
        bx.imageSmoothingEnabled = false;
        for (const it of L) {
          const p = it.p, s = p.s, o = it.o;
          if (it.f === 't') { const arr = o.b ? S.bush : S.tree, im = arr[o.v % arr.length], dw = (o.b ? S.bw : S.tw) * s, dh = dw * im.height / im.width; bx.fillStyle = 'rgba(0,0,0,.18)'; bx.beginPath(); bx.ellipse(p.sx, p.sy, dw * 0.4, dw * 0.12, 0, 0, TAU); bx.fill(); bx.drawImage(im, p.sx - dw / 2, p.sy - dh, dw, dh); }
          else if (it.f === 'c') { const dw = 9 * s * Math.max(0.15, Math.abs(Math.cos(this.t * 4 + o.x))); bx.drawImage(S.coin, p.sx - dw / 2, p.sy - 13 * s, dw, 9 * s); }
          else if (it.f === 'b') { const dw = 14 * s, bob = Math.sin(this.t * 3 + o.x) * 1.5 * s; bx.fillStyle = 'rgba(0,0,0,.2)'; bx.beginPath(); bx.ellipse(p.sx, p.sy, dw * 0.45, dw * 0.15, 0, 0, TAU); bx.fill(); bx.drawImage(S.box, p.sx - dw / 2, p.sy - 20 * s + bob, dw, dw); }
          else if (it.f === 'puddle') { const dw = 26 * s; bx.drawImage(this.CB.oil, p.sx - dw / 2, p.sy - dw * 0.18, dw, dw * 0.36); }
          else if (it.f === 'ball') { const dw = 12 * s; bx.save(); bx.translate(p.sx, p.sy - dw * 0.5 - 2 * s); bx.rotate(this.t * 12); bx.drawImage(S.ball, -dw / 2, -dw / 2, dw, dw); bx.restore(); }
          else if (it.f === 'k') {
            const bear = Math.atan2(o.y - this.camy, o.x - this.camx), th = wrapA(o.a + o.spinA - bear), idx = ((Math.round(th / TAU * 16) % 16) + 16) % 16;
            const im = S.k[o.i][idx], dw = KW * s, dh = dw * im.height / im.width; let yy = p.sy - dh * (31 / 34), al = 1;
            if (o.fall > 0) { const f = o.fall / 1.3; al = f; yy += (1 - f) * dh * 0.6; }
            bx.globalAlpha = al; bx.fillStyle = 'rgba(0,0,0,.28)'; bx.beginPath(); bx.ellipse(p.sx, p.sy, dw * 0.36, dw * 0.1, 0, 0, TAU); bx.fill();
            if (o.boost > 0 && idx <= 2 || o.boost > 0 && idx >= 14) { bx.fillStyle = (this.t * 20 | 0) & 1 ? '#ffb300' : '#ff4f1f'; bx.beginPath(); bx.ellipse(p.sx, p.sy - dh * 0.32, dw * 0.12, dh * 0.2, 0, 0, TAU); bx.fill(); }
            bx.drawImage(im, p.sx - dw / 2, yy, dw, dh); bx.globalAlpha = 1;
            if (o.nm && (o !== me || this.spec) && p.z < 520) this.tags.push({ x: p.sx * this.ps - this.ox, y: yy * this.ps - this.oy, n: o.nm, c: o.c.body });
            if (o === me && this.charge > 0.75 && !this.over) { const col = this.charge > 1.6 ? ['#ff8a1e', '#ffd34d'] : ['#5ad1ff', '#e6f8ff']; for (let q = 0; q < 6; q++) { bx.fillStyle = col[q & 1]; bx.fillRect(p.sx + (q < 3 ? -1 : 1) * dw * 0.32 + rand(-2, 2) * s * 0.3, p.sy - rand(0, 5) * s * 0.4, Math.max(1, s * 0.9), Math.max(1, s * 0.9)); } }
          }
        }
        /* seasonal weather */
        if (th.fx !== 'none') {
          const n = th.fx === 'snow' ? 110 : 45, dt = Math.min(0.05, Math.max(0, this.t - (this.fxT || this.t))), dca = wrapA(this.ca - (this.fxA == null ? this.ca : this.fxA)); this.fxT = this.t; this.fxA = this.ca;
          if (!this.fxp || this.fxp.length !== n) { this.fxp = []; for (let q = 0; q < n; q++) this.fxp.push({ x: Math.random() * RW, y: Math.random() * RH, ph: rand(0, TAU), sp: rand(0.6, 1.4), c: q % 3 }); }
          const cols = th.fx === 'snow' ? ['#ffffff', '#ffffff', '#dfeeff'] : th.fx === 'leaf' ? ['#e8541f', '#ffb02e', '#c8322a'] : ['#ffc2dc', '#ffffff', '#ff9cc8'];
          for (const q of this.fxp) {
            q.y += (th.fx === 'snow' ? 22 : 16) * q.sp * dt * (RH / 180); q.x += (Math.sin(this.t * 1.7 + q.ph) * 10 - dca / dt * F * 0.9 * (dt > 0 ? 1 : 0)) * dt + (th.fx === 'leaf' ? 6 * dt : 0);
            if (q.y > RH) { q.y -= RH; q.x = Math.random() * RW; } if (q.x < 0) q.x += RW; if (q.x > RW) q.x -= RW;
            bx.fillStyle = cols[q.c]; const sz = q.sp > 1.1 ? 2 : 1; if (th.fx === 'leaf') bx.fillRect(q.x | 0, q.y | 0, 2, (Math.sin(this.t * 6 + q.ph) > 0) ? 1 : 2); else bx.fillRect(q.x | 0, q.y | 0, sz, sz);
          }
        }
        /* blit + shake */
        c.imageSmoothingEnabled = false;
        const shx = this.shake > 0 ? rand(-1, 1) * this.shake * 6 : 0;
        c.drawImage(this.buf, -this.ox + shx, -this.oy, RW * this.ps, RH * this.ps);
        c.imageSmoothingEnabled = true;
        this.hud(c, w, h);
      },
      /* ---------- SNES-style menus (title + results). Only the buttons do anything: no "tap anywhere". ---------- */
      drawMenu(c) {
        const ps = this.ps; if (!ps || !this.W) return;
        const RW = Math.ceil(this.W / ps), RH = Math.ceil(this.H / ps);
        if (!this.mcv || this.mcv.width !== RW || this.mcv.height !== RH) { this.mcv = mkCv(RW, RH); this.mx = this.mcv.getContext('2d'); }
        const x = this.mx, ox = Math.round(this.ox / ps), oy = Math.round(this.oy / ps), pw = Math.floor(this.w / ps), ph = Math.floor(this.h / ps);
        x.clearRect(0, 0, RW, RH); x.imageSmoothingEnabled = false;
        x.fillStyle = 'rgba(12,14,52,.5)'; x.fillRect(0, 0, RW, RH);
        /* SNES-ish dither on the dark backdrop */
        x.fillStyle = 'rgba(0,0,20,.18)'; for (let j = 0; j < RH; j += 2) x.fillRect(0, j, RW, 1);
        this.mo = [ox, oy]; this.mb = [];
        x.save(); x.translate(ox, oy);
        if (this.state === 'ready') this.menuTitle(x, pw, ph); else this.menuResults(x, pw, ph);
        x.restore();
        c.imageSmoothingEnabled = false; c.drawImage(this.mcv, -this.ox, -this.oy, RW * ps, RH * ps); c.imageSmoothingEnabled = true;
      },
      /* phones: keep the menu clear of the like/comment rail on the right */
      railW() { const ps = this.ps || 2; return (matchMedia('(pointer: coarse)').matches && this.W < 640 && this.H > this.W) ? Math.round(64 / ps) : 0; },
      kartIcon(x, i, X, Y, h, dir) { const S = this.KS && this.KS[i]; if (!S) return; const im = S[dir == null ? 12 : dir], w = Math.round(h * 40 / 34); x.drawImage(im, Math.round(X), Math.round(Y), w, Math.round(h)); return w; },
      menuTitle(x, pw, ph) {
        const t = this.t, touch = matchMedia('(pointer: coarse)').matches, rail = this.railW(), cx = (pw - rail) >> 1, uw = pw - rail, inL = NET.s && NET.s.kind === 'kart';
        let L = 1, S = 1, G = 3, bh = 0, need = 0;
        for (const cf of [[3, 2, 14], [2, 2, 10], [2, 1, 7], [1, 1, 4]]) { [L, S, G] = cf; bh = 7 * S + 7 + 13; need = 14 * L + 16 + G + 38 + G + bh * 2 + 5 + G + 20; if (need <= ph - 6 && 24 * (L + 1) + 10 <= uw) break; }
        let y = Math.max(3, Math.floor((ph - need) / 2));
        /* logo */
        const bob = Math.round(Math.sin(t * 2.2));
        put(x, 'GREG', cx, y + bob, L, GOLD, 'c'); y += 7 * L + 2;
        const kw = ptw('KART', L + 1); put(x, 'KART', cx, y, L + 1, PINK, 'c'); y += 7 * (L + 1) + 3;
        /* checkered flag strip, scrolling */
        const sx0 = cx - (kw >> 1), off = Math.floor(t * 6) % 4;
        x.fillStyle = NAVY; x.fillRect(sx0 - 1, y - 1, kw + 2, 6);
        for (let q = 0; q < kw; q += 2) for (let r = 0; r < 2; r++) { x.fillStyle = (((q + off) >> 1) + r) & 1 ? '#ffffff' : '#1a1a24'; x.fillRect(sx0 + q, y + r * 2, Math.min(2, kw - q), 2); }
        /* sparkles round the logo */
        const lx0 = cx - (kw >> 1), ly0 = y - 7 * (L + 1) - 7 * L - 6;
        [[-6, 2, 0], [kw + 5, 6, 1.7], [kw + 2, 7 * L + 6, 3.1], [-4, 7 * L + 9 + 3 * L, 4.4]].forEach(([dx, dy, ph0]) => twinkle(x, lx0 + dx, ly0 + dy, Math.sin(t * 3 + ph0) * 1.4));
        y += 4 + G;
        /* track picker window: < map  SEASON / NAME / dots  > */
        const tw = Math.min(uw - 8, 196), th = 38, tx = Math.round(cx - tw / 2), map = tw >= 150;
        win(x, tx, y, tw, th, false);
        const ab = (Math.floor(t * 3) & 1), txl = tx + (map ? 50 : 18);
        put(x, '<', tx + 5 - ab, y + th / 2 - 3, 1, GOLD, 'l'); put(x, '>', tx + tw - 5 + ab, y + th / 2 - 3, 1, GOLD, 'r');
        if (map) { x.fillStyle = '#0b1140'; x.fillRect(tx + 15, y + 5, 28, 28); x.fillStyle = '#f4f4ff'; x.fillRect(tx + 15, y + 33, 28, 1); if (this.mini) { x.imageSmoothingEnabled = true; x.drawImage(this.mini, tx + 15, y + 5, 28, 28); x.imageSmoothingEnabled = false; } }
        put(x, TR.season, txl, y + 6, 1, SEASONCOL[TR.id] || '#ffffff', 'l');
        put(x, TR.name, txl, y + 16, 1, '#ffffff', 'l');
        for (let q = 0; q < TRACKS.length; q++) { x.fillStyle = NAVY; x.fillRect(txl - 1 + q * 7, y + 27, 5, 5); x.fillStyle = q === this.ti ? '#ffe14d' : '#5a66b8'; x.fillRect(txl + q * 7, y + 28, 3, 3); }
        if (this.bestLap && tw >= 170) put(x, fmtT(this.bestLap), tx + tw - 14, y + 27, 1, '#7fe0ff', 'r');
        this.mb.push({ k: 'prev', x: tx - 8, y: y - 4, w: tw * 0.4 + 8, h: th + 8 }, { k: 'next', x: tx + tw * 0.6, y: y - 4, w: tw * 0.4 + 8, h: th + 8 });
        y += th + G;
        /* the two buttons */
        const bw = Math.min(uw - 8, 180), bx = Math.round(cx - bw / 2), iw0 = Math.round((bh - 11) * 40 / 34), room = bw - iw0 - 14;
        const items = [['cpu', ['VS BOTS', 'BOTS'], ['5 CPU RIVALS · SOLO', '5 CPU RIVALS', 'SOLO']], ['fr', ['VS FRIENDS', 'FRIENDS'], inL ? ['LOBBY ' + NET.s.code + ' · ' + NET.s.players.length + ' IN', 'LOBBY ' + NET.s.code] : ['ONLINE · UP TO 6', 'ONLINE RACE']]];
        let LS = S, LJ = 0; const fitsAll = (sc, j) => items.every(([, labs]) => ptw(labs[j], sc) <= room);
        if (fitsAll(S, 0)) LJ = 0; else if (fitsAll(S, 1)) LJ = 1; else { LS = 1; LJ = fitsAll(1, 0) ? 0 : 1; }
        const sel = clamp(this.sel | 0, 0, 1);
        items.forEach(([k, labs, subs], i) => {
          const by = y + i * (bh + 5), on = sel === i;
          const lab = labs[LJ]; const sub = subs.find(q => ptw(q, 1) <= room) || subs[subs.length - 1];
          win(x, bx, by, bw, bh, on);
          const ih = bh - 11;
          if (k === 'cpu') this.kartIcon(x, 1, bx + 5, by + 6, ih, 12);
          else { this.kartIcon(x, 2, bx + 3, by + 7, ih - 2, 12); this.kartIcon(x, 0, bx + 8, by + 4, ih, 12); }
          const ls = LS, tx2 = bx + iw0 + 10, ty2 = by + Math.round((bh - (7 * ls + 3 + 7)) / 2);
          put(x, lab, tx2, ty2, ls, on ? '#ffffff' : '#dfe4ff', 'l');
          put(x, sub, tx2, ty2 + 7 * ls + 3, 1, on ? '#ffe14d' : '#9fb0ff', 'l');
          if (on && !touch && bx >= 10) put(x, '>', bx - 4 + Math.round(Math.sin(t * 9)), by + bh / 2 - 4, 1, GOLD, 'r');
          this.mb.push({ k, i, x: bx, y: by, w: bw, h: bh });
        });
        y += bh * 2 + 5 + G;
        /* hints */
        const fit = a => a.find(q => ptw(q, 1) <= uw - 4);
        const hint = fit(touch ? ['TAP < > TO CHANGE TRACK', 'TAP < > FOR TRACKS', '< > TRACKS'] : ['< > TRACK   { } PICK   ENTER RACE', '< > TRACK  ENTER RACE']);
        if (hint) put(x, hint, cx, y, 1, '#dbe4ff', 'c');
        const h2 = fit(touch ? ['HOLD LEFT OR RIGHT TO STEER', 'HOLD LEFT/RIGHT TO STEER', 'HOLD A SIDE TO STEER'] : ['SPACE USES YOUR ITEM']);
        if (h2 && ph - y > 22) put(x, h2, cx, y + 11, 1, '#9fb0ff', 'c');
      },
      menuResults(x, pw, ph) {
        const t = this.t, rows = this.order || this.karts, me = this.me, pl = this.place || 0, N = this.net, rail = this.railW(), cx = (pw - rail) >> 1, uw = pw - rail;
        let L = 1, rh = 10, G = 3;
        for (const cf of [[2, 12, 10], [2, 11, 6], [1, 10, 4]]) { [L, rh, G] = cf; const need = 7 * (L + 1) + 4 + 10 + G + 6 * rh + 8 + G + 10 + G + 19; if (need <= ph - 4) break; }
        const need = 7 * (L + 1) + 4 + 10 + G + 6 * rh + 8 + G + 10 + G + 19;
        let y = Math.max(2, Math.floor((ph - need) / 2));
        const pcol = PLACECOL[pl] || '#ffffff';
        put(x, ORD[pl], cx, y + Math.round(Math.sin(t * 3)), L + 1, pcol, 'c');
        if (pl === 0) { const w0 = ptw(ORD[pl], L + 1); twinkle(x, cx - w0 / 2 - 6, y + 3, Math.sin(t * 4) * 1.5); twinkle(x, cx + w0 / 2 + 5, y + 7 * (L + 1) - 2, Math.sin(t * 4 + 2) * 1.5); }
        y += 7 * (L + 1) + 4;
        { const a = (pl === 0 ? 'YOU WIN ' : pl < 3 ? 'PODIUM AT ' : 'FINISHED ') + TR.name + '!'; put(x, ptw(a, 1) <= uw - 4 ? a : TR.name, cx, y, 1, '#ffffff', 'c'); } y += 10 + G;
        const ww = Math.min(uw - 10, 190), wx = Math.round(cx - ww / 2), wh = 6 * rh + 8;
        win(x, wx, y, ww, wh, false);
        rows.slice(0, 6).forEach((k, i) => {
          const ry = y + 4 + i * rh, ty = ry + Math.floor((rh - 7) / 2);
          if (k === me) { x.fillStyle = 'rgba(255,225,77,.32)'; x.fillRect(wx + 3, ry, ww - 6, rh - 1); }
          put(x, String(i + 1), wx + 7, ty, 1, i < 3 ? (PLACECOL[i][2]) : '#ffffff', 'l');
          x.fillStyle = NAVY; x.fillRect(wx + 15, ty, 7, 7); x.fillStyle = k.c.body; x.fillRect(wx + 16, ty + 1, 5, 5);
          const tm = k.done ? fmtT(k.time - (this.t0r || 0)) : (N && k.human ? 'RACING' : '--'), room = Math.max(3, Math.floor((ww - 26 - 6 - ptw(tm, 1) - 5) / 6));
          put(x, String(k.nm || k.c.name).slice(0, Math.min(12, room)), wx + 26, ty, 1, '#ffffff', 'l');
          put(x, tm, wx + ww - 6, ty, 1, k.done ? '#ffe14d' : '#9fb0ff', 'r');
        });
        y += wh + G;
        { const a = '+' + this.score + ' PTS' + (this.bestLap ? '   BEST LAP ' + fmtT(this.bestLap) : ''); put(x, ptw(a, 1) <= uw - 4 ? a : '+' + this.score + ' PTS', cx, y, 1, '#7fe0ff', 'c'); } y += 10 + G;
        const items = N ? (N.host ? [['again', 'REMATCH'], ['lobby', 'LOBBY']] : [['lobby', 'LOBBY']]) : [['again', 'RACE AGAIN', 'AGAIN'], ['menu', 'MENU']];
        const gap = 6, bw = items.length === 1 ? Math.min(110, ww) : Math.floor((ww - gap) / 2), bh = 17, sel = clamp(this.sel | 0, 0, items.length - 1);
        const x0 = Math.round(cx - (bw * items.length + gap * (items.length - 1)) / 2), ready = this.dead > 0.6;
        const coarse = matchMedia('(pointer: coarse)').matches;
        items.forEach(([k, lab, short], i) => {
          const bx = x0 + i * (bw + gap), on = ready && sel === i; if (short && ptw(lab, 1) > bw - 8) lab = short;
          win(x, bx, y, bw, bh, on); put(x, lab, bx + bw / 2, y + 5, 1, on ? '#ffffff' : '#c8d0ff', 'c');
          if (on && !coarse && bx >= 8) put(x, '>', bx - 3 + Math.round(Math.sin(t * 9)), y + 5, 1, GOLD, 'r');
          this.mb.push({ k, i, x: bx, y, w: bw, h: bh });
        });
        if (N && !N.host && (Math.floor(t * 2) & 1)) put(x, 'WAITING FOR THE HOST...', cx, Math.min(ph - 9, y + bh + 4), 1, '#dbe4ff', 'c');
      },
      menuAt(p) { const ps = this.ps, o = this.mo; if (!ps || !o || !this.mb) return null; const lx = (p.x + this.ox) / ps - o[0], ly = (p.y + this.oy) / ps - o[1]; return this.mb.find(b => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h) || null; },
      menuTap(p) { const b = this.menuAt(p); if (!b) return; if (b.i != null) this.sel = b.i; this.menuDo(b.k); },
      menuHover(p) { const b = this.menuAt(p); if (b && b.i != null && this.sel !== b.i) { this.sel = b.i; sfx(990, 0.03, 0.025, 'square'); } },
      menuDo(k) {
        if (k === 'prev' || k === 'next') { this.pickTrack(k === 'prev' ? -1 : 1); return; }
        if (k === 'cpu') { if (this.state === 'ready') { this.sel = 0; this.kick(); } return; }
        if (k === 'fr') { sfx(880, 0.06, 0.04, 'square'); LOBBY.open(this); return; }
        if (this.state !== 'dead' || this.dead < 0.6) return;
        if (k === 'again') { if (this.net) { if (this.net.host) this.mpRematch(); } else { this.reset(); this.state = 'run'; try { JING('start'); } catch (_) {} } return; }
        if (k === 'menu') { sfx(660, 0.06, 0.04, 'square'); this.reset(); this.sel = 0; return; }
        if (k === 'lobby') { this.mpToLobby(); return; }
      },
      menuKey(e) {
        const k = e.key, down = e.type === 'keydown';
        const nav = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(k); if (!nav) return false; if (!down) return true;
        const n = (this.mb || []).filter(b => b.i != null).length || 1, mv = d => { this.sel = ((this.sel | 0) + d + n) % n; sfx(990, 0.03, 0.025, 'square'); };
        if (this.state === 'ready') {
          if (k === 'ArrowLeft' || k === 'ArrowRight') this.pickTrack(k === 'ArrowLeft' ? -1 : 1);
          else if (k === 'ArrowUp' || k === 'ArrowDown') mv(k === 'ArrowUp' ? -1 : 1);
          else if (!e.repeat) this.menuDo((this.sel | 0) === 1 ? 'fr' : 'cpu');
          return true;
        }
        if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') { mv(k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 1); return true; }
        if (!e.repeat) { const b = (this.mb || []).find(q => q.i === clamp(this.sel | 0, 0, n - 1)); if (b) this.menuDo(b.k); }
        return true;
      },
      /* ---- online races (GregNet). Each phone drives its own kart and sends it 20x a second; the host drives the bots
         and sends everyone's karts back. Items: the host numbers every ball/oil slick, whoever gets hit says so. ---- */
      mp: true, mpKind: 'kart', mpMin: 2, mpSub: 'up to 6 racers', mpNote: 'Empty spots on the grid are filled with bot racers. Players past 6 watch.',
      mpHostStart(players) {
        const n = ((this.net && this.net.n) || 0) + 1, list = players.slice(0, NK).map((p, i) => [p.id, String(p.name || 'Player').slice(0, 14), i]);
        const data = { ti: this.ti == null ? SEASON : this.ti, list, n }; this.mpBegin(data, 'h'); return data;
      },
      mpClientStart(data, me) { this.mpBegin(data, me); },
      mpBegin(data, me) {
        this.net = { host: me === 'h', me, n: data.n, sendT: 0 }; this.hid = 0; this.spec = false;
        if (!this.tex) this.ensure();
        this.ti = data.ti; this.reset();
        let mine = null;
        data.list.forEach(([pid, nm, ki]) => { const k = this.karts[ki]; if (!k) return; k.pid = pid; k.nm = nm; k.ai = false; k.human = true; if (pid === me) mine = k; });
        this.karts.forEach(k => { k.rem = this.net.host ? (k.human && k !== mine) : k !== mine; });
        this.spec = !mine; this.me = mine || this.karts[0];
        this.ca = this.me.a; this.cam(); this.state = 'run'; window.__mpGame = this;
        try { JING('start'); } catch (_) {}
      },
      mpRematch() { if (this.net && this.net.host && NET.s) { const d = this.mpHostStart(NET.s.players); if (d) NET.start(d); } },
      mpToLobby() { if (this.net && this.net.host && NET.s) NET.toLobby(); this.mpStop(); LOBBY.open(this); },
      mpStop() { this.net = null; this.spec = false; if (window.__mpGame === this) window.__mpGame = null; this.reset(); },
      mpLobby() { this.mpStop(); },
      mpEnd() { if (this.net) this.mpStop(); },
      mpLeft(id) { if (!this.net || !this.net.host) return; const k = this.karts.find(q => q.pid === id); if (k) { k.rem = false; k.ai = true; k.pid = null; k.skill = 0.95; k.nx = null; } },
      kst(k) { const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100; return [r1(k.x), r1(k.y), r2(k.a), r1(k.v), r1(k.vx), r1(k.vy), k.lap, k.prog, r2(Math.max(0, k.spin)), r2(Math.max(0, k.fall)), r2(Math.max(0, k.boost)), k.coins, k.done ? r2(k.time - (this.t0r || 0)) : -1]; },
      kset(k, s) {
        if (!k || !Array.isArray(s) || s.length < 13) return;
        if (k.nx == null) { k.x = s[0]; k.y = s[1]; k.a = s[2]; }
        k.nx = s[0]; k.ny = s[1]; k.na = s[2]; k.v = s[3]; k.vx = s[4]; k.vy = s[5]; k.lap = s[6]; k.prog = s[7]; k.spin = s[8]; k.fall = s[9]; k.boost = s[10]; k.coins = s[11];
        if (s[12] >= 0 && !k.done) { k.done = true; k.time = (this.t0r || this.t) + s[12]; this.fin.push(k); }
      },
      follow(k, dt) {
        if (k.nx == null) return;
        k.nx += k.vx * dt; k.ny += k.vy * dt; k.fall = Math.max(0, k.fall - dt); k.boost = Math.max(0, k.boost - dt);
        if (k.spin > 0) { k.spin -= dt; k.spinA += dt * 15; } else k.spinA = 0;
        const dx = k.nx - k.x, dy = k.ny - k.y, f = Math.min(1, dt * 12);
        if (dx * dx + dy * dy > 70 * 70) { k.x = k.nx; k.y = k.ny; k.a = k.na; } else { k.x += dx * f; k.y += dy * f; k.a = wrapA(k.a + wrapA(k.na - k.a) * f); }
      },
      netTick(dt) {
        const N = this.net; N.sendT -= dt; if (N.sendT > 0) return; N.sendT = 0.05;
        if (N.host) NET.bcast({ k: 'S', n: N.n, K: this.karts.map(k => [k.i].concat(this.kst(k))) }, true);
        else if (!this.spec) NET.send({ k: 'p', n: N.n, s: this.kst(this.me) }, true);
      },
      addHaz(h) {
        const N = this.net; if (!N) { this.haz.push(h); return; }
        if (N.host) { h.id = ++this.hid; this.haz.push(h); NET.bcast({ k: 'hz', n: N.n, h }); }
        else NET.send({ k: 'u', n: N.n, h });
      },
      hazGone(h) { const N = this.net; if (!N || !h.id) return; if (N.host) NET.bcast({ k: 'rm', n: N.n, id: h.id }); else NET.send({ k: 'hh', n: N.n, id: h.id }); },
      dropHaz(id) { const i = this.haz.findIndex(q => q.id === id); if (i >= 0) this.haz.splice(i, 1); },
      mpMsg(from, d) {
        const N = this.net; if (!N || !d || typeof d !== 'object' || d.n !== N.n) return;
        if (N.host) {
          if (d.k === 'p') { const k = this.karts.find(q => q.pid === from && q.rem); if (k) this.kset(k, d.s); }
          else if (d.k === 'u' && d.h && (d.h.k === 'ball' || d.h.k === 'puddle')) { const q = d.h, ok = v => typeof v === 'number' && isFinite(v); if (!ok(q.x) || !ok(q.y)) return; this.addHaz(q.k === 'ball' ? { k: 'ball', x: q.x, y: q.y, vx: ok(q.vx) ? clamp(q.vx, -500, 500) : 0, vy: ok(q.vy) ? clamp(q.vy, -500, 500) : 0, life: 3.2, own: q.own | 0, age: 0 } : { k: 'puddle', x: q.x, y: q.y, life: 30 }); }
          else if (d.k === 'hh') { if (this.haz.some(q => q.id === d.id)) { this.dropHaz(d.id); NET.bcast({ k: 'rm', n: N.n, id: d.id }); } }
          return;
        }
        if (d.k === 'S' && Array.isArray(d.K)) d.K.forEach(e => { const k = this.karts[e[0]]; if (k && k.rem) this.kset(k, e.slice(1)); });
        else if (d.k === 'hz' && d.h) { if (!this.haz.some(q => q.id === d.h.id)) this.haz.push(d.h); }
        else if (d.k === 'rm') this.dropHaz(d.id);
      },
      ht(c, s, x, y, size, fill, al, stroke) {
        c.font = '400 ' + size + 'px ' + sk.font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        c.lineWidth = Math.max(3, size / 5); c.strokeStyle = stroke || '#14143a'; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y);
      },
      icon(c, it, x, y, s) { const im = this.IC && this.IC[it]; if (!im) return; c.imageSmoothingEnabled = false; c.drawImage(im, Math.round(x - s / 2), Math.round(y - s / 2), Math.round(s), Math.round(s)); c.imageSmoothingEnabled = true; },
      hud(c, w, h) {
        if (this.state !== 'ready' && this.tags) this.tags.forEach(g => this.ht(c, g.n, g.x, g.y - 8, 12, '#ffffff', 'center', g.c));
        const me = this.me, big = clamp(Math.min(w, h) / 9, 30, 64), sm = clamp(big * 0.36, 12, 22), fmt = t => { t = Math.max(0, t); const m = Math.floor(t / 60), s = t - m * 60; return m + "'" + (s < 10 ? '0' : '') + s.toFixed(2).replace('.', '"'); };
        if (this.state === 'run') {
          this.ht(c, 'LAP ' + clamp(me.lap, 1, LAPS) + '/' + LAPS, 12, 26, sm, '#ffffff');
          if (this.net) this.ht(c, (this.spec ? 'WATCHING ' + (me.nm || me.c.name) : 'ONLINE') + (NET.s ? ' · ' + NET.s.code : ''), 12, 26 + sm * 1.25, sm * 0.6, '#7fe0ff');
          this.ht(c, fmt(this.cd > 0 ? 0 : (me.done ? me.time : this.t) - (this.t0r || 0)), w - 12, 26, sm, '#ffe14d', 'right');
          /* item box */
          const r = this.itemRect(); c.fillStyle = 'rgba(20,20,58,.55)'; rr(c, r.x, r.y, r.w, r.h, 10); c.fill(); c.lineWidth = 3; c.strokeStyle = '#ffffff'; rr(c, r.x, r.y, r.w, r.h, 10); c.stroke();
          if (this.roll > 0) this.icon(c, ['boost', 'ball', 'puddle'][Math.floor(this.t * 14) % 3], r.x + r.w / 2, r.y + r.h / 2, r.w * 0.82);
          else if (me.item) { this.icon(c, me.item, r.x + r.w / 2, r.y + r.h / 2, r.w * 0.82); const L = ITEMS[me.item]; this.ht(c, L[0], r.x + r.w / 2, r.y + r.h + sm * 0.75, sm * 0.62, '#ffffff', 'center'); this.ht(c, L[1], r.x + r.w / 2, r.y + r.h + sm * 1.55, sm * 0.5, '#ffe14d', 'center'); }
          /* coins + minimap */
          c.fillStyle = '#c47d00'; c.beginPath(); c.arc(22, h - 22, 10, 0, TAU); c.fill(); c.fillStyle = '#ffcf2e'; c.beginPath(); c.arc(22, h - 22, 7.5, 0, TAU); c.fill();
          this.ht(c, '×' + me.coins, 38, h - 22, sm, '#ffffff');
          const ms = clamp(Math.min(w, h) * 0.2, 64, 120); c.globalAlpha = 0.85; c.drawImage(this.mini, w - ms - 8, 44, ms, ms); c.globalAlpha = 1;
          this.karts.slice().reverse().forEach(k => { c.fillStyle = k.c.body; c.strokeStyle = '#fff'; c.lineWidth = k === me ? 2.5 : 1.5; c.beginPath(); c.arc(w - ms - 8 + k.x / TS * ms, 44 + k.y / TS * ms, k === me ? 5 : 3.5, 0, TAU); c.fill(); c.stroke(); });
          /* place */
          const pl = this.placeOf(me), pc = ['#ffd700', '#e0e6f0', '#e09a5a', '#ffffff', '#ffffff', '#ffffff'][pl];
          this.ht(c, ORD[pl], w - 12, h - big * 0.6, big, pc, 'right');
          if (this.charge > 0.75 && !this.over) this.ht(c, this.charge > 1.6 ? 'TURBO!' : 'turbo', w / 2, h - 30, sm, this.charge > 1.6 ? '#ffb300' : '#7fe0ff', 'center');
        }
        if (this.state === 'run' && this.cd > 0) { const n = Math.ceil(this.cd); const s = n > 3 ? '' : n > 0 ? String(n) : ''; if (s) this.ht(c, s, w / 2, h * 0.4, big * 1.8, '#ffe14d', 'center'); }
        if (this.state === 'run' && this.cd <= 0 && this.t - (this.t0r || 0) < 1) this.ht(c, 'GO!', w / 2, h * 0.4, big * 1.6, '#3ad16b', 'center');
        if (this.state === 'run' && this.msgT > 0 && this.cd <= 0) this.ht(c, this.msg2, w / 2, h * 0.32, big * 0.75, this.msg2 === 'FINISH!' ? '#ffe14d' : '#ffffff', 'center');
        if (this.state === 'ready' || this.state === 'dead') this.drawMenu(c);
      }
    }, MIX);
  }

  skin('kart', {
    bg: ['#7cc4ff', '#2f6fe0'], pat: 'none', fg: '#ffffff', dim: '#dbeeff', panel: '#14143a', pfg: '#ffffff', dark: true,
    line: '#14143a', lw: 0, r: 12, pal: ['#e8343f', '#2f7bff', '#ffcf33', '#18b06a'], good: '#3ad16b', bad: '#ff4f6d',
    font: '"Bungee","Arial Black",sans-serif', fw: 400, fs: 1, mono: '"Bungee","Arial Black",sans-serif', mw: 400, ms: 0.8,
    veil: 'rgba(14,16,52,.6)', vfg: '#ffffff',
    slide: '#1d2a7a', sbgc: '#1d2a7a', sfg: '#ffffff', sdim: '#c9d6ff', stag: '#ffe14d', tsize: 28, tfw: 400, tls: '.02em',
    frame: 'border:4px solid #14143a;border-radius:14px;box-shadow:0 0 0 3px #ffe14d,0 10px 22px rgba(10,16,60,.45)'
  });
  NEW_SLIDES.push(mk(makeKart(SKINS.kart), 'Greg Kart', SKINS.kart, 'Old-school kart racing on 4 seasonal tracks: Greg Circuit, Sunny Bay, Maple Hollow and icy Frost Peak. 3 laps against 5 rivals. Grab item boxes, throw paper balls, drop oil slicks and fire turbo rockets. Tap Play with friends to race up to 6 people online.', '#kart #racing #retro #16bit #multiplayer', 15.2e9, 4.4e9, 2.1e9, 'kart'));

