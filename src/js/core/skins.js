  /* ---------- skins: every game gets its own look, as if a different person made it ---------- */
  const SKINS = {};
  const skin = (name, o) => (SKINS[name] = Object.assign({
    lw: 0, hard: 0, soft: 0, r: 10, sq: false, glow: 0, scan: false, bevel: false, sketch: false, pat: 'none', patc: 'rgba(0,0,0,.08)',
    fs: 1, ms: 1, fw: 700, mw: 500, case: null, dcase: null, veil: 'rgba(0,0,0,.55)', vfg: '#ffffff', dark: false,
    sh: '#000000', shc: 'rgba(0,0,0,.22)', tsize: 22, tls: '-.01em', tcase: 'none', frame: ''
  }, o, { name }));

  skin('comic', {
    bg: ['#ffe94d', '#ffd21f'], pat: 'halftone', patc: 'rgba(232,33,47,.24)', fg: '#111111', dim: '#6b5200', panel: '#ffffff', pfg: '#111111',
    line: '#111111', lw: 3.5, hard: 5, sh: '#111111', r: 6, pal: ['#e8212f', '#1f6fff', '#0fbf6a', '#ff8a00'], good: '#0a9d52', bad: '#e8212f',
    font: '"Bangers","Impact","Arial Black",sans-serif', fw: 400, fs: 1.2, mono: '"Comic Neue","Comic Sans MS",cursive', mw: 700, ms: 1,
    veil: 'rgba(255,233,77,.8)', vfg: '#111111',
    slide: '#2f6bff', sbgc: '#2f6bff', sfg: '#ffffff', sdim: '#dbe6ff', stag: '#ffe94d', tsize: 30, tfw: 400, tls: '.02em',
    frame: 'border:4px solid #111;border-radius:10px;box-shadow:7px 7px 0 #111'
  });
  skin('vapor', {
    bg: ['#ff9fe0', '#8fd6ff'], pat: 'sun', patc: 'rgba(122,44,255,.55)', fg: '#2b0b5c', dim: '#6a3fb0', panel: '#ffffff', pfg: '#2b0b5c',
    line: '#2b0b5c', lw: 2, r: 18, soft: 14, shc: 'rgba(80,20,140,.3)', pal: ['#7a2cff', '#00c2d1', '#ff4fb6', '#ffd23f'], good: '#00a38a', bad: '#ff2e7e',
    font: '"Righteous","Arial Black",sans-serif', fw: 400, fs: 1.02, mono: '"Space Mono","Courier New",monospace', mw: 700, ms: 0.88,
    veil: 'rgba(255,255,255,.55)', vfg: '#2b0b5c',
    slide: 'linear-gradient(180deg,#ffa8e4,#a6e3ff)', sbgc: '#d6c4f2', sfg: '#2b0b5c', sdim: '#5a2fa3', stag: '#6a1fe6', tsize: 24, tfw: 400,
    frame: 'border-radius:30px;box-shadow:0 0 0 5px rgba(255,255,255,.75),0 14px 34px rgba(80,20,140,.35)'
  });
  skin('fintech', {
    bg: ['#f7f9fc', '#edf1f7'], pat: 'grid', patc: 'rgba(10,37,64,.045)', fg: '#0a2540', dim: '#6b7c93', panel: '#ffffff', pfg: '#0a2540',
    line: 'rgba(10,37,64,.14)', lw: 1, r: 10, soft: 16, shc: 'rgba(50,50,93,.2)', pal: ['#635bff', '#0f9d6b', '#ffb020', '#0a2540'], good: '#0f9d6b', bad: '#df1b41',
    font: '"IBM Plex Sans",system-ui,sans-serif', fw: 600, mono: '"IBM Plex Mono",ui-monospace,monospace', mw: 500, ms: 0.92,
    veil: 'rgba(237,241,247,.82)', vfg: '#0a2540',
    slide: '#dfe6f1', sbgc: '#dfe6f1', sfg: '#0a2540', sdim: '#5b6c85', stag: '#4d45e0', tsize: 21, tfw: 600, tls: '-.02em',
    frame: 'border-radius:14px;box-shadow:0 2px 4px rgba(10,37,64,.12),0 18px 40px rgba(50,50,93,.28)'
  });
  skin('candy', {
    bg: ['#ffc9e3', '#ffe6f2'], pat: 'dots', patc: 'rgba(255,255,255,.75)', fg: '#6a1b4d', dim: '#b0508a', panel: '#ffffff', pfg: '#6a1b4d',
    line: '#6a1b4d', lw: 0, r: 26, soft: 18, shc: 'rgba(190,60,140,.28)', pal: ['#ff5fa8', '#5fd9bd', '#ffcf5c', '#b794ff'], good: '#25b894', bad: '#ff4d6d',
    font: '"Fredoka","Arial Rounded MT Bold",sans-serif', fw: 600, mono: '"Nunito",system-ui,sans-serif', mw: 800, ms: 0.98, case: 'lower',
    veil: 'rgba(255,214,235,.78)', vfg: '#6a1b4d',
    slide: 'linear-gradient(180deg,#ffb7da,#ffe0ef)', sbgc: '#ffcbe3', sfg: '#6a1b4d', sdim: '#a2497f', stag: '#d6197f', tsize: 25, tfw: 600, tls: '0',
    frame: 'border-radius:34px;box-shadow:0 0 0 6px #fff,0 14px 30px rgba(190,60,140,.35)'
  });
  skin('terminal', {
    bg: ['#04110a', '#020a06'], pat: 'none', fg: '#4dff88', dim: '#2aa355', panel: '#06180d', pfg: '#4dff88', line: '#2aa355', lw: 1.5, r: 2,
    pal: ['#4dff88', '#ffb000', '#35d0ff', '#ff4d4d'], good: '#4dff88', bad: '#ff4d4d', scan: true, dark: true,
    font: '"VT323","Courier New",monospace', fw: 400, fs: 1.38, dcase: 'upper', mono: '"VT323","Courier New",monospace', mw: 400, ms: 1.3, case: 'upper',
    veil: 'rgba(2,10,6,.82)', vfg: '#4dff88',
    slide: '#010503', sbgc: '#010503', sfg: '#4dff88', sdim: '#2aa355', stag: '#ffb000', tsize: 30, tfw: 400, tls: '.04em', tcase: 'uppercase',
    frame: 'border-radius:16px;box-shadow:0 0 0 3px #0c1a12,0 0 0 8px #17281d,0 0 28px rgba(77,255,136,.4)'
  });
  skin('brut', {
    bg: ['#a4f0d6', '#a4f0d6'], pat: 'grid', patc: 'rgba(0,0,0,.09)', fg: '#000000', dim: '#1f5a49', panel: '#ffffff', pfg: '#000000',
    line: '#000000', lw: 3, hard: 6, sh: '#000000', r: 6, pal: ['#ff5c8a', '#4d8dff', '#ffd23f', '#ffffff'], good: '#12b886', bad: '#ff4d4d',
    font: '"Space Grotesk",system-ui,sans-serif', fw: 700, mono: '"Space Mono",ui-monospace,monospace', mw: 700, ms: 0.84,
    veil: 'rgba(164,240,214,.7)', vfg: '#000000',
    slide: '#ffd23f', sbgc: '#ffd23f', sfg: '#000000', sdim: '#4a3c00', stag: '#b4005a', tsize: 24, tfw: 700, tls: '-.03em',
    frame: 'border:3px solid #000;border-radius:8px;box-shadow:8px 8px 0 #000'
  });
  skin('win95', {
    bg: ['#008080', '#008080'], pat: 'none', fg: '#ffffff', dim: '#bfe8e8', panel: '#c0c0c0', pfg: '#000000', line: '#000000', lw: 0, r: 0, bevel: true,
    pal: ['#000080', '#800000', '#006060', '#6a006a'], good: '#008000', bad: '#cc0000',
    font: '"Tahoma","Verdana",sans-serif', fw: 700, fs: 0.95, mono: '"Tahoma","Verdana",sans-serif', mw: 400, ms: 0.9,
    veil: 'rgba(0,128,128,.6)', vfg: '#ffffff',
    slide: '#008080', sbgc: '#008080', sfg: '#ffffff', sdim: '#cfeeee', stag: '#ffff00', tsize: 21, tfw: 700, tls: '0',
    frame: 'border:3px solid;border-color:#ffffff #404040 #404040 #ffffff;border-radius:0;outline:1px solid #000'
  });
  skin('klein', {
    bg: ['#1b2cff', '#1426e0'], pat: 'stripes', patc: 'rgba(255,255,255,.07)', fg: '#ffffff', dim: '#b9c2ff', panel: '#ffffff', pfg: '#1b2cff',
    line: '#ffffff', lw: 0, r: 0, pal: ['#ff6a00', '#ffe600', '#00e5a8', '#ffffff'], good: '#00e5a8', bad: '#ff6a00',
    font: '"Anton","Impact",sans-serif', fw: 400, fs: 1.12, dcase: 'upper', mono: '"Oswald","Arial Narrow",sans-serif', mw: 500, ms: 1, case: 'upper',
    veil: 'rgba(20,38,224,.78)', vfg: '#ffffff',
    slide: '#f1f0ea', sbgc: '#f1f0ea', sfg: '#1b2cff', sdim: '#5560ff', stag: '#e85a00', tsize: 32, tfw: 400, tls: '.01em', tcase: 'uppercase',
    frame: 'border-radius:0;box-shadow:none'
  });
  skin('pixel', {
    bg: ['#9bbc0f', '#8bac0f'], pat: 'pix', patc: 'rgba(15,56,15,.07)', fg: '#0f380f', dim: '#306230', panel: '#9bbc0f', pfg: '#0f380f',
    line: '#0f380f', lw: 2, r: 0, sq: true, pal: ['#0f380f', '#306230', '#0f380f', '#306230'], good: '#0f380f', bad: '#306230',
    font: '"Press Start 2P","Courier New",monospace', fw: 400, fs: 0.6, mono: '"Press Start 2P","Courier New",monospace', mw: 400, ms: 0.5,
    veil: 'rgba(155,188,15,.82)', vfg: '#0f380f',
    slide: '#c8cbb8', sbgc: '#c8cbb8', sfg: '#2a2c25', sdim: '#5a5d50', stag: '#0f380f', tsize: 15, tfw: 400, tls: '0',
    frame: 'border-radius:0;box-shadow:0 0 0 4px #0f380f,0 0 0 11px #4a4d44,0 0 0 13px #2a2c25'
  });
  skin('notebook', {
    bg: ['#fcfdff', '#f2f6ff'], pat: 'ruled', patc: 'rgba(40,90,200,.3)', fg: '#1b2a8c', dim: '#6f7bc0', panel: '#ffffff', pfg: '#1b2a8c',
    line: '#1b2a8c', lw: 2.5, r: 8, sketch: true, pal: ['#e2362b', '#1b2a8c', '#2bb673', '#f2a900'], good: '#2bb673', bad: '#e2362b',
    font: '"Caveat","Comic Sans MS",cursive', fw: 700, fs: 1.32, mono: '"Caveat","Comic Sans MS",cursive', mw: 600, ms: 1.2,
    veil: 'rgba(252,253,255,.8)', vfg: '#1b2a8c',
    slide: '#e6d2ae', sbgc: '#e6d2ae', sfg: '#3a2a14', sdim: '#7a6238', stag: '#1b2a8c', tsize: 32, tfw: 700, tls: '0',
    frame: 'border:9px solid #fffdf6;border-radius:3px;box-shadow:0 8px 20px rgba(60,40,10,.4)'
  });
  skin('neon', {
    bg: ['#14002b', '#2b0057'], pat: 'grid', patc: 'rgba(255,43,214,.16)', fg: '#ffffff', dim: '#c9a8ff', panel: '#1d0140', pfg: '#ffffff',
    line: '#ff2bd6', lw: 2, r: 4, glow: 12, pal: ['#ff2bd6', '#00f0ff', '#ffe600', '#8a5cff'], good: '#00f0ff', bad: '#ff2bd6', dark: true,
    font: '"Orbitron","Arial Black",sans-serif', fw: 800, fs: 0.84, mono: '"Orbitron",sans-serif', mw: 500, ms: 0.72, case: 'upper',
    veil: 'rgba(20,0,43,.8)', vfg: '#ffffff',
    slide: '#0a0014', sbgc: '#0a0014', sfg: '#ffffff', sdim: '#b79be8', stag: '#00f0ff', tsize: 19, tfw: 800, tls: '.06em', tcase: 'uppercase',
    frame: 'border-radius:10px;box-shadow:0 0 0 2px #ff2bd6,0 0 22px #ff2bd6,0 0 64px rgba(0,240,255,.35)'
  });
  skin('slime', {
    bg: ['#ff7a00', '#ff9a2e'], pat: 'splat', patc: 'rgba(124,255,0,.4)', fg: '#2b0a3d', dim: '#6b2f87', panel: '#ffffff', pfg: '#2b0a3d',
    line: '#2b0a3d', lw: 3, hard: 4, sh: '#2b0a3d', r: 18, pal: ['#7cff00', '#a24dff', '#00c8ff', '#ff2b6a'], good: '#2bb300', bad: '#ff2b6a',
    font: '"Titan One","Arial Black",sans-serif', fw: 400, fs: 0.96, mono: '"Nunito",system-ui,sans-serif', mw: 800, ms: 1,
    veil: 'rgba(255,122,0,.78)', vfg: '#2b0a3d',
    slide: '#7cff00', sbgc: '#7cff00', sfg: '#2b0a3d', sdim: '#4d3a00', stag: '#7a12d6', tsize: 24, tfw: 400, tls: '0',
    frame: 'border:4px solid #2b0a3d;border-radius:26px;box-shadow:6px 6px 0 #2b0a3d'
  });
  skin('swiss', {
    bg: ['#f5f5f2', '#f5f5f2'], pat: 'none', fg: '#111111', dim: '#7a7a76', panel: '#ffffff', pfg: '#111111', line: '#111111', lw: 1, r: 0,
    pal: ['#ff3300', '#111111', '#2255ff', '#b5b5b0'], good: '#111111', bad: '#ff3300',
    font: '"Archivo",system-ui,sans-serif', fw: 800, mono: '"IBM Plex Mono",ui-monospace,monospace', mw: 500, ms: 0.88,
    veil: 'rgba(245,245,242,.88)', vfg: '#111111',
    slide: '#e9e9e5', sbgc: '#e9e9e5', sfg: '#111111', sdim: '#6c6c68', stag: '#ff3300', tsize: 24, tfw: 800, tls: '-.04em',
    frame: 'border-radius:0;box-shadow:0 0 0 1px #111'
  });
  skin('seventies', {
    bg: ['#f4a636', '#e8742a'], pat: 'rays', patc: 'rgba(255,240,200,.16)', fg: '#3a1c0a', dim: '#7a4a24', panel: '#fff1d0', pfg: '#3a1c0a',
    line: '#3a1c0a', lw: 2.5, r: 20, pal: ['#c8381e', '#1d7a6b', '#f2c230', '#6b2d12'], good: '#1d7a6b', bad: '#c8381e',
    font: '"Shrikhand","Georgia",serif', fw: 400, fs: 0.95, mono: '"Courier Prime","Courier New",monospace', mw: 700, ms: 0.92,
    veil: 'rgba(232,116,42,.78)', vfg: '#3a1c0a',
    slide: '#5a2a12', sbgc: '#5a2a12', sfg: '#ffe9b8', sdim: '#d9b27a', stag: '#f2c230', tsize: 24, tfw: 400, tls: '0',
    frame: 'border:6px solid #ffe9b8;border-radius:32px;box-shadow:0 0 0 3px #c8381e,0 14px 28px rgba(0,0,0,.45)'
  });
  skin('typewriter', {
    bg: ['#dcc6a0', '#cdb68c'], pat: 'speck', patc: 'rgba(60,40,10,.12)', fg: '#2a1f14', dim: '#6e5a40', panel: '#f6ecd4', pfg: '#2a1f14',
    line: '#2a1f14', lw: 1.5, hard: 3, sh: 'rgba(42,31,20,.4)', r: 2, pal: ['#b3261e', '#1f5a7a', '#8a6d1d', '#2e6b3a'], good: '#2e6b3a', bad: '#b3261e',
    font: '"Special Elite","Courier New",monospace', fw: 400, fs: 0.96, mono: '"Courier Prime","Courier New",monospace', mw: 700, ms: 0.94,
    veil: 'rgba(220,198,160,.8)', vfg: '#2a1f14',
    slide: '#a38b63', sbgc: '#a38b63', sfg: '#1f160d', sdim: '#4d3b22', stag: '#7a120c', tsize: 22, tfw: 400, tls: '0',
    frame: 'border-radius:3px;box-shadow:0 0 0 2px #2a1f14,0 12px 22px rgba(30,20,5,.45)'
  });
  skin('blueprint', {
    bg: ['#0e4a8a', '#0a3d75'], pat: 'grid', patc: 'rgba(255,255,255,.13)', fg: '#ffffff', dim: '#9cc7f2', panel: '#0c4580', pfg: '#ffffff', line: '#ffffff', lw: 1.5, r: 0,
    pal: ['#ffd84d', '#9cc7f2', '#ff8a5c', '#9cf2c9'], good: '#9cf2c9', bad: '#ff8a5c', dark: true,
    font: '"Courier Prime","Courier New",monospace', fw: 700, mono: '"Courier Prime","Courier New",monospace', mw: 400, ms: 0.94, case: 'upper',
    veil: 'rgba(10,61,117,.8)', vfg: '#ffffff',
    slide: '#082b52', sbgc: '#082b52', sfg: '#ffffff', sdim: '#8fb8e6', stag: '#ffd84d', tsize: 20, tfw: 700, tls: '.03em', tcase: 'uppercase',
    frame: 'border:2px solid #ffffff;border-radius:0;box-shadow:0 0 0 6px #082b52,0 0 0 7px rgba(255,255,255,.6)'
  });
  skin('luxury', {
    bg: ['#0d0d0d', '#1a1408'], pat: 'deco', patc: 'rgba(201,162,39,.5)', fg: '#e8c56a', dim: '#a08a4a', panel: '#16120a', pfg: '#e8c56a', line: '#c9a227', lw: 1.5, r: 0,
    pal: ['#c9a227', '#e8e1d0', '#a01c2b', '#2e7d5b'], good: '#c9a227', bad: '#c0283a', dark: true,
    font: '"Cinzel","Georgia",serif', fw: 700, fs: 0.9, mono: '"Cinzel","Georgia",serif', mw: 500, ms: 0.74, case: 'upper',
    veil: 'rgba(13,13,13,.84)', vfg: '#e8c56a',
    slide: '#050505', sbgc: '#050505', sfg: '#e8c56a', sdim: '#9c8745', stag: '#fff2c2', tsize: 20, tfw: 700, tls: '.08em', tcase: 'uppercase',
    frame: 'border:2px solid #c9a227;border-radius:0;box-shadow:0 0 0 5px #050505,0 0 0 6px #c9a227'
  });

  skin('chalk', {
    bg: ['#2f4a3c', '#274034'], pat: 'speck', patc: 'rgba(255,255,255,.12)', fg: '#f4f1e6', dim: '#b9c9b8', panel: '#355645', pfg: '#f4f1e6', line: '#f4f1e6', lw: 2.5, r: 10, sketch: true,
    pal: ['#ffd966', '#8fd3ff', '#ff9aa2', '#b5e48c'], good: '#b5e48c', bad: '#ff7b7b', dark: true,
    font: '"Caveat","Comic Sans MS",cursive', fw: 700, fs: 1.3, mono: '"Caveat","Comic Sans MS",cursive', mw: 600, ms: 1.18, veil: 'rgba(39,64,52,.82)', vfg: '#f4f1e6',
    tsize: 32, tfw: 700, tls: '0'
  });
  skin('sticker', {
    bg: ['#e9e0ff', '#f6f1ff'], pat: 'dots', patc: 'rgba(160,108,213,.22)', fg: '#231942', dim: '#6b5a9b', panel: '#ffffff', pfg: '#231942', line: '#231942', lw: 3, hard: 3, sh: '#231942', r: 14,
    pal: ['#ff6b6b', '#4ecdc4', '#ffe66d', '#a06cd5'], good: '#1fae9f', bad: '#ff4d4d', font: '"Lilita One","Arial Black",sans-serif', fw: 400, fs: 1, mono: '"Nunito",system-ui,sans-serif', mw: 800, ms: 0.98,
    veil: 'rgba(246,241,255,.8)', vfg: '#231942', tsize: 26, tfw: 400, tls: '0'
  });
  skin('newsprint', {
    bg: ['#e8e6df', '#dcd9d0'], pat: 'speck', patc: 'rgba(0,0,0,.1)', fg: '#1a1a1a', dim: '#5a5a55', panel: '#f5f3ec', pfg: '#1a1a1a', line: '#1a1a1a', lw: 1.5, r: 0,
    pal: ['#c1121f', '#1a1a1a', '#d9a404', '#4a4a4a'], good: '#2e6b3a', bad: '#c1121f', font: '"Playfair Display","Georgia",serif', fw: 900, fs: 0.98, mono: '"Courier Prime","Courier New",monospace', mw: 700, ms: 0.92,
    veil: 'rgba(232,230,223,.84)', vfg: '#1a1a1a', tsize: 24, tfw: 900, tls: '-.02em'
  });
  skin('sky', {
    bg: ['#6fb1ff', '#ffe3c4'], pat: 'none', fg: '#14284b', dim: '#3a5a8a', panel: '#ffffff', pfg: '#14284b', line: '#14284b', lw: 2.5, hard: 4, sh: '#14284b', r: 12,
    pal: ['#7b4fd6', '#ff8a3d', '#ffd23f', '#2fbf71'], good: '#2fbf71', bad: '#e5484d', font: '"Lilita One","Arial Black",sans-serif', fw: 400, fs: 1, mono: '"Nunito",system-ui,sans-serif', mw: 800, ms: 0.98,
    veil: 'rgba(111,177,255,.7)', vfg: '#14284b', tsize: 28, tfw: 400, tls: '0'
  });

  let SK = SKINS.comic, GM = null;
  /* looks for the Dec 2026 rebuilds (Slice, Pig Launch, Lanes, Snack Attack, Pinball, Grand Prix) */
  skin('cutboard', { bg: ['#9a6238', '#5b3419'], fg: '#fff6e4', dim: '#e2c7a4', panel: '#6b3f20', pfg: '#fff6e4', dark: true, line: '#2d1405', r: 12, pal: ['#ffd54a', '#8de36a', '#ff4d5e', '#ffb13d'], good: '#8de36a', bad: '#ff4d5e', font: '"Titan One","Arial Black",sans-serif', fw: 400, mono: '"Nunito",system-ui,sans-serif', mw: 800, veil: 'rgba(45,20,5,.7)', vfg: '#fff6e4', tsize: 28, tfw: 400, tls: '0' });
  skin('piggy', { bg: ['#7fd0f7', '#5d9a38'], fg: '#fffdf4', dim: '#e4f3d2', panel: '#fff3d6', pfg: '#4a2434', line: '#4a2434', lw: 3, r: 14, pal: ['#ffd23f', '#7cc04b', '#ff9db0', '#c65b46'], good: '#7cc04b', bad: '#e2433a', dark: true, font: '"Baloo 2","Arial Rounded MT Bold",sans-serif', fw: 800, mono: '"Nunito",system-ui,sans-serif', mw: 800, veil: 'rgba(74,36,52,.6)', vfg: '#fffdf4', tsize: 28, tfw: 800, tls: '-.01em' });
  skin('laneworld', { bg: ['#a4d84c', '#7fb834'], fg: '#ffffff', dim: '#eaffc9', panel: '#ffffff', pfg: '#1d2433', line: '#1d2433', lw: 3, r: 12, dark: true, pal: ['#ff5a4e', '#4d8dff', '#ffd23f', '#5fd35a'], good: '#5fd35a', bad: '#ff5a4e', font: '"Bungee","Arial Black",sans-serif', fw: 400, mono: '"Nunito",system-ui,sans-serif', mw: 800, veil: 'rgba(20,28,44,.5)', vfg: '#ffffff', stag: '#1d2433', tsize: 24, tfw: 400, tls: '0' });
  skin('picnic', { bg: ['#f7f1e3', '#e8564f'], fg: '#fffaf0', dim: '#ffe1d6', panel: '#ffffff', pfg: '#5a2320', line: '#5a2320', lw: 2.5, r: 14, dark: true, pal: ['#59b84a', '#ffd23f', '#e8564f', '#7a4a2a'], good: '#59b84a', bad: '#b3202a', font: '"Fredoka","Arial Rounded MT Bold",sans-serif', fw: 600, mono: '"Nunito",system-ui,sans-serif', mw: 800, veil: 'rgba(90,35,32,.6)', vfg: '#ffffff', tsize: 27, tfw: 600, tls: '0' });
  skin('gpx', { bg: ['#4b9b45', '#1c2430'], fg: '#ffffff', dim: '#c9d3e2', panel: '#1c2430', pfg: '#ffffff', line: '#ffffff', r: 8, dark: true, pal: ['#e8303c', '#2f7bff', '#ffd23f', '#ffffff'], good: '#5fd35a', bad: '#e8303c', font: '"Chakra Petch","Arial Black",sans-serif', fw: 700, mono: '"Chakra Petch",ui-monospace,monospace', mw: 600, veil: 'rgba(16,22,32,.7)', vfg: '#ffffff', stag: '#ffd23f', tsize: 27, tfw: 700, tls: '-.01em', tcase: 'uppercase' });
