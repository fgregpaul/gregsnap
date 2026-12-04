  /* --- Munch (maze chase) --- */
  const MAZE = [
    '#############', '#o....#....o#', '#.###.#.###.#', '#...........#', '#.##.###.##.#', '#....#.#....#', '####.#.#.####', '#...........#',
    '####.#.#.####', '#....#.#....#', '#.##.###.##.#', '#...........#', '#.###.#.###.#', '#o....#....o#', '#############'
  ];
  function makeMunch(sk) {
    const MW = 13, MH = 15, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    return Object.assign({
      sk, hold: true, title: 'Munch', how: 'Swipe to turn. Eat every dot. Big dots let you chase the ghosts.',
      state: 'ready', score: 0, best: 0, lives: 3, dead: 0, shake: 0, flash: 0, floats: [], map: [], dots: 0, p: null, gh: [], pw: 0, want: [0, 0], sx: 0, sy: 0, down: false, t: 0, chain: 0, lvl: 1, inv: 0,
      geom() { this.cs = Math.floor(Math.min((this.w - 12) / MW, (this.h - 90) / MH)); this.gx = Math.floor((this.w - this.cs * MW) / 2); this.gy = 62 + Math.floor((this.h - 90 - this.cs * MH) / 2); },
      layout() { this.geom(); },
      fillMap() { this.map = MAZE.map(r => r.split('')); this.dots = 0; this.map.forEach(r => r.forEach(ch => { if (ch === '.' || ch === 'o') this.dots++; })); },
      place() { this.p = { x: 6, y: 11, dx: 0, dy: 0 }; this.want = [-1, 0]; this.gh = [0, 1, 2, 3].map(i => ({ x: [1, 11, 1, 11][i], y: [3, 3, 7, 7][i], dx: 0, dy: 0, col: i, eaten: 0, rel: i * 1.2 })); this.pw = 0; this.chain = 0; this.inv = 1.5; },
      reset() { this.geom(); this.fillMap(); this.place(); this.lives = 3; this.score = 0; this.lvl = 1; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      open(x, y) { return x >= 0 && y >= 0 && x < MW && y < MH && this.map[y][x] !== '#'; },
      key(e) { if (e.type !== 'keydown' || this.state !== 'run') return false; const m = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code]; if (!m) return false; this.want = m; return true; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e); this.sx = p[0]; this.sy = p[1]; this.down = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (!this.down) return; const p = ptrPos(cv, e), dx = p[0] - this.sx, dy = p[1] - this.sy; if (Math.hypot(dx, dy) < 18) return; this.want = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; this.sx = p[0]; this.sy = p[1]; });
        const up = () => { this.down = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      adv(e, dist, choose) {
        let guard = 0;
        while (dist > 1e-6 && guard++ < 8) {
          const ax = Math.abs(e.x - Math.round(e.x)) < 1e-6, ay = Math.abs(e.y - Math.round(e.y)) < 1e-6;
          if (ax && ay) { e.x = Math.round(e.x); e.y = Math.round(e.y); choose(e); if (!e.dx && !e.dy) return; }
          let room;
          if (e.dx) { const nx = e.dx > 0 ? Math.floor(e.x + 1e-6) + 1 : Math.ceil(e.x - 1e-6) - 1; room = Math.abs(nx - e.x); } else { const ny = e.dy > 0 ? Math.floor(e.y + 1e-6) + 1 : Math.ceil(e.y - 1e-6) - 1; room = Math.abs(ny - e.y); }
          const s = Math.min(dist, room); e.x += e.dx * s; e.y += e.dy * s; dist -= s;
          if (Math.abs(e.x - Math.round(e.x)) < 1e-6) e.x = Math.round(e.x); if (Math.abs(e.y - Math.round(e.y)) < 1e-6) e.y = Math.round(e.y);
        }
      },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        this.t += dt; this.pw = Math.max(0, this.pw - dt); this.inv = Math.max(0, this.inv - dt); const p = this.p;
        // reverse instantly
        if (this.want[0] === -p.dx && this.want[1] === -p.dy && (p.dx || p.dy)) { p.dx = this.want[0]; p.dy = this.want[1]; }
        this.adv(p, dt * 5.4, e => {
          const w = this.want; if (w[0] || w[1]) { if (this.open(e.x + w[0], e.y + w[1])) { e.dx = w[0]; e.dy = w[1]; } }
          if (!this.open(e.x + e.dx, e.y + e.dy)) { e.dx = 0; e.dy = 0; }
        });
        const tx = Math.round(p.x), ty = Math.round(p.y);
        if (Math.abs(p.x - tx) < 0.35 && Math.abs(p.y - ty) < 0.35) { const ch = this.map[ty][tx]; if (ch === '.' || ch === 'o') { this.map[ty][tx] = ' '; this.dots--; this.score += ch === 'o' ? 50 : 10; this.best = Math.max(this.best, this.score); if (ch === 'o') { this.pw = 7; this.chain = 0; sfx(300, 0.2, 0.06, 'square'); } else if (Math.floor(this.t * 10) % 2) sfx(520, 0.03, 0.02); } }
        if (this.dots <= 0) { this.lvl++; this.score += 200; this.fillMap(); this.place(); this.floats.push({ t: 'LEVEL ' + this.lvl, x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); sfx(780, 0.3, 0.06); return; }
        this.gh.forEach(g => {
          if (g.rel > 0) { g.rel -= dt; return; }
          const fr = this.pw > 0 && !g.eaten, sp = (fr ? 3.1 : 4.0 + this.lvl * 0.25) * (g.eaten ? 1.8 : 1) * dt;
          this.adv(g, sp, e => {
            const opts = DIRS.filter(d => this.open(e.x + d[0], e.y + d[1]) && !(d[0] === -e.dx && d[1] === -e.dy));
            if (!opts.length) { e.dx = -e.dx; e.dy = -e.dy; return; }
            let tgt = [p.x, p.y]; if (g.eaten) tgt = [6, 7]; else if (g.col % 2 && !fr) tgt = [p.x + p.dx * 3, p.y + p.dy * 3];
            let best = null, bd = fr ? -1 : 1e9; opts.forEach(d => { const dd = (e.x + d[0] - tgt[0]) ** 2 + (e.y + d[1] - tgt[1]) ** 2 + rand(0, 1.5); if (fr ? dd > bd : dd < bd) { bd = dd; best = d; } });
            if (Math.random() < 0.12 && !g.eaten) best = pick(opts);
            e.dx = best[0]; e.dy = best[1];
          });
          if (g.eaten && Math.hypot(g.x - 6, g.y - 7) < 0.3) g.eaten = 0;
          if (!g.eaten && this.inv <= 0 && Math.hypot(g.x - p.x, g.y - p.y) < 0.62) {
            if (fr) { g.eaten = 1; this.chain++; const pts = 200 * this.chain; this.score += pts; this.floats.push({ t: '+' + pts, x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); sfx(800, 0.12, 0.06); }
            else { this.lives--; this.shake = 0.6; this.flash = 0.4; sfx(130, 0.4, 0.07, 'sawtooth'); buzz(60); if (this.lives <= 0) { this.finish(); return; } this.place(); this.state = 'run'; }
          }
        });
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs, gx = this.gx, gy = this.gy, p = this.p;
        drawBg(c, w, this.h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 4, rand(-1, 1) * this.shake * 4);
        for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
          const ch = this.map[y][x], X = gx + x * cs, Y = gy + y * cs;
          if (ch === '#') box(c, X + 1.5, Y + 1.5, cs - 3, cs - 3, { fill: sk.pal[1], r: Math.min(sk.r, cs * 0.32), hard: 0, soft: 0, lw: sk.lw ? Math.min(1.5, sk.lw) : 0 });
          else if (ch === '.') dot(c, X + cs / 2, Y + cs / 2, cs * 0.09, sk.fg, { lw: 0 });
          else if (ch === 'o') dot(c, X + cs / 2, Y + cs / 2, cs * (0.2 + Math.sin(this.t * 8) * 0.03), sk.pal[3], { lw: 0 });
        }
        const mo = Math.abs(Math.sin(this.t * 14)) * 0.5 + 0.05, ang = Math.atan2(p.dy || 0, p.dx || 1), PX = gx + (p.x + 0.5) * cs, PY = gy + (p.y + 0.5) * cs;
        if (!(this.inv > 0 && Math.floor(this.t * 14) % 2)) { c.fillStyle = sk.pal[3]; c.beginPath(); c.moveTo(PX, PY); c.arc(PX, PY, cs * 0.42, ang + mo, ang + TAU - mo); c.closePath(); c.fill(); if (sk.lw) { c.lineWidth = Math.min(1.5, sk.lw); c.strokeStyle = sk.line; c.stroke(); } }
        this.gh.forEach(g => {
          const X = gx + (g.x + 0.5) * cs, Y = gy + (g.y + 0.5) * cs, fr = this.pw > 0 && !g.eaten, blink = this.pw < 2 && Math.floor(this.t * 8) % 2, f = g.eaten ? null : fr ? (blink ? '#ffffff' : sk.pal[2]) : sk.pal[[0, 2, 0, 2][g.col]];
          const r = cs * 0.4; if (f) { c.fillStyle = f; c.beginPath(); c.arc(X, Y - r * 0.1, r, Math.PI, 0); c.lineTo(X + r, Y + r * 0.85); for (let i = 0; i < 4; i++) c.lineTo(X + r - (i + 0.5) * r / 2, Y + r * 0.5 + (i % 2 ? 0 : r * 0.35)); c.lineTo(X - r, Y + r * 0.85); c.closePath(); c.fill(); if (sk.lw && !fr) { c.lineWidth = Math.min(1.5, sk.lw); c.strokeStyle = sk.line; c.stroke(); } }
          [-1, 1].forEach(s => { dot(c, X + s * r * 0.38, Y - r * 0.15, r * 0.24, '#ffffff', { lw: 0 }); dot(c, X + s * r * 0.38 + g.dx * r * 0.1, Y - r * 0.15 + g.dy * r * 0.1, r * 0.11, '#111111', { lw: 0 }); });
        });
        c.restore();
        txt(c, 'SCORE ' + this.score, 14, 28, 14, sk.fg, 'left', MONO); txt(c, 'LVL ' + this.lvl, w / 2, 28, 12, sk.dim, 'center', MONO);
        for (let i = 0; i < 3; i++) dot(c, w - 22 - i * 20, 28, 7, i < this.lives ? sk.pal[3] : sk.dim, { lw: 0 });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  /* --- skins for this batch --- */
  skin('lcd', {
    bg: ['#c7d6a1', '#b3c58a'], pat: 'pix', patc: 'rgba(15,56,15,.07)', fg: '#0f380f', dim: '#4d6b3a', panel: '#d6e4b4', pfg: '#0f380f',
    line: '#0f380f', lw: 2, hard: 0, sh: '#0f380f', r: 0, sq: true, pal: ['#0f380f', '#306230', '#8bac0f', '#4d6b3a'], good: '#306230', bad: '#0f380f',
    font: '"Press Start 2P","Courier New",monospace', fw: 400, fs: 0.62, mono: '"VT323","Courier New",monospace', mw: 400, ms: 1.25, case: 'upper', dcase: 'upper',
    veil: 'rgba(199,214,161,.85)', vfg: '#0f380f', bevel: false,
    slide: '#8bac0f', sbgc: '#8bac0f', sfg: '#0f380f', sdim: '#2c4a1c', stag: '#0f380f', tsize: 17, tfw: 400, tls: '0', tcase: 'uppercase',
    frame: 'border-radius:6px;box-shadow:0 0 0 3px #0f380f,0 0 0 7px #8f9a7a'
  });
  skin('arctic', {
    bg: ['#eef6fb', '#d8e9f5'], pat: 'grid', patc: 'rgba(60,120,170,.12)', fg: '#16324a', dim: '#6b8aa3', panel: '#ffffff', pfg: '#16324a',
    line: '#16324a', lw: 1, soft: 10, shc: 'rgba(22,50,74,.18)', r: 10, pal: ['#2f80ed', '#56ccf2', '#bb6bd9', '#f2994a'], good: '#27ae60', bad: '#eb5757',
    font: '"Space Grotesk","Arial",sans-serif', fw: 700, fs: 0.95, mono: '"IBM Plex Mono","Courier New",monospace', mw: 500, ms: 0.92,
    veil: 'rgba(238,246,251,.82)', vfg: '#16324a',
    slide: '#ffffff', sbgc: '#ffffff', sfg: '#16324a', sdim: '#4b6a85', stag: '#2f80ed', tsize: 22, tfw: 700, tls: '-.02em',
    frame: 'border-radius:30px;box-shadow:0 0 0 1px #b9d3e6,0 16px 30px rgba(40,90,130,.25)'
  });
  skin('park', {
    bg: ['#93ad5c', '#4a7536'], pat: 'none', fg: '#f7f1e3', dim: '#d9e4c8', panel: '#f7f1e3', pfg: '#1f2b22', dark: true,
    line: '#23533a', lw: 0, hard: 0, r: 14, pal: ['#e2554a', '#f6cd5e', '#23533a', '#c48a4a'], good: '#f6cd5e', bad: '#e2554a',
    font: '"Playfair Display",Georgia,serif', fw: 700, fs: 1, mono: 'Figtree,system-ui,sans-serif', mw: 600, ms: 1,
    veil: 'rgba(18,30,20,.6)', vfg: '#f7f1e3',
    slide: '#3c6230', sbgc: '#3c6230', sfg: '#f7f1e3', sdim: '#d9e4c8', stag: '#f6cd5e', tsize: 26, tfw: 700, tls: '0',
    frame: 'border-radius:22px;box-shadow:0 0 0 2px #23533a'
  });
  skin('grape', {
    bg: ['#2d0a4e', '#4b1380'], pat: 'dots', patc: 'rgba(255,214,0,.1)', fg: '#fff3c4', dim: '#c3a1ee', panel: '#3d1370', pfg: '#fff3c4', dark: true,
    line: '#ffd60a', lw: 3, hard: 4, sh: '#ffd60a', r: 16, pal: ['#ffd60a', '#ff5fa2', '#47e0c7', '#7aa2ff'], good: '#47e0c7', bad: '#ff5fa2',
    font: '"Archivo","Arial Black",sans-serif', fw: 800, fs: 0.95, mono: '"Space Mono","Courier New",monospace', mw: 700, ms: 0.9,
    veil: 'rgba(45,10,78,.8)', vfg: '#fff3c4',
    slide: '#ffd60a', sbgc: '#ffd60a', sfg: '#2d0a4e', sdim: '#5b3b00', stag: '#7a12d6', tsize: 23, tfw: 800, tls: '-.01em',
    frame: 'border-radius:24px;box-shadow:0 0 0 3px #ffd60a,6px 6px 0 3px #12002a'
  });
  skin('ember', {
    bg: ['#140a05', '#2a1409'], pat: 'stripes', patc: 'rgba(255,120,20,.07)', fg: '#ffe4cc', dim: '#b0795a', panel: '#2d160a', pfg: '#ffe4cc', dark: true,
    line: '#ff7a18', lw: 2, glow: 6, r: 4, pal: ['#ff7a18', '#ffd166', '#06d6a0', '#ef476f'], good: '#06d6a0', bad: '#ef476f',
    font: '"Oswald","Impact",sans-serif', fw: 500, fs: 1.02, mono: '"Courier Prime","Courier New",monospace', mw: 700, ms: 0.9, dcase: 'upper',
    veil: 'rgba(20,10,5,.82)', vfg: '#ffe4cc',
    slide: '#140a05', sbgc: '#140a05', sfg: '#ffe4cc', sdim: '#d09a78', stag: '#ff7a18', tsize: 26, tfw: 500, tls: '.06em', tcase: 'uppercase',
    frame: 'box-shadow:0 0 0 2px #ff7a18,0 0 26px rgba(255,122,24,.35)'
  });
  skin('lawn', {
    bg: ['#9be37a', '#6fc455'], pat: 'stripes', patc: 'rgba(255,255,255,.1)', fg: '#10361a', dim: '#2f6b3a', panel: '#f4ffe9', pfg: '#10361a',
    line: '#10361a', lw: 2.5, hard: 3, sh: '#10361a', r: 14, pal: ['#e63946', '#ffb703', '#3a86ff', '#7b2cbf'], good: '#2f9e44', bad: '#e63946',
    font: '"Fredoka","Arial Rounded MT Bold",sans-serif', fw: 600, fs: 1.05, mono: '"Nunito",system-ui,sans-serif', mw: 800, ms: 0.95,
    veil: 'rgba(155,227,122,.8)', vfg: '#10361a',
    slide: '#10361a', sbgc: '#10361a', sfg: '#e8ffd9', sdim: '#a8d99a', stag: '#ffd84d', tsize: 24, tfw: 600, tls: '0',
    frame: 'border-radius:28px;box-shadow:0 0 0 3px #10361a,0 12px 24px rgba(10,50,20,.4)'
  });
  skin('bubblegum', {
    bg: ['#ffc2e2', '#ff9ed2'], pat: 'dots', patc: 'rgba(255,255,255,.4)', fg: '#4a1a3b', dim: '#a8467f', panel: '#fff0f8', pfg: '#4a1a3b',
    line: '#4a1a3b', lw: 3, hard: 4, sh: '#4a1a3b', r: 22, pal: ['#ff4fa3', '#37c8ff', '#ffd23f', '#8be04e'], good: '#3bb54a', bad: '#ff3b6b',
    font: '"Titan One","Arial Black",sans-serif', fw: 400, fs: 0.95, mono: '"Fredoka","Nunito",sans-serif', mw: 600, ms: 1,
    veil: 'rgba(255,194,226,.8)', vfg: '#4a1a3b',
    slide: '#ff4fa3', sbgc: '#ff4fa3', sfg: '#ffffff', sdim: '#ffe0f0', stag: '#ffee58', tsize: 25, tfw: 400, tls: '0',
    frame: 'border-radius:34px;box-shadow:0 0 0 4px #4a1a3b,7px 7px 0 4px #4a1a3b'
  });
  skin('arcade', {
    bg: ['#04040f', '#0a0a28'], pat: 'grid', patc: 'rgba(40,80,255,.18)', fg: '#fff200', dim: '#6f77ff', panel: '#0d0d3a', pfg: '#ffffff', dark: true,
    line: '#2f4bff', lw: 3, r: 2, sq: false, pal: ['#fff200', '#2f4bff', '#ff2a2a', '#ff9bd0'], good: '#3dff7a', bad: '#ff2a2a',
    font: '"Press Start 2P","Courier New",monospace', fw: 400, fs: 0.55, mono: '"VT323","Courier New",monospace', mw: 400, ms: 1.2, case: 'upper', dcase: 'upper',
    veil: 'rgba(4,4,15,.85)', vfg: '#fff200',
    slide: '#04040f', sbgc: '#04040f', sfg: '#fff200', sdim: '#9aa3ff', stag: '#ff9bd0', tsize: 16, tfw: 400, tls: '0', tcase: 'uppercase',
    frame: 'box-shadow:0 0 0 3px #2f4bff,0 0 24px rgba(47,75,255,.45)'
  });

  NEW_SLIDES.push(
    mk(makeGregle(SKINS.typewriter), 'Gregle', SKINS.typewriter, 'Guess the five-letter word in six tries. Green means right spot, yellow means wrong spot.', '#wordle #word #brain', 11.2e9, 4.4e9, 2.1e9, 'gregle'),
    mk(makeBlocks(SKINS.lcd), 'Blockfall', SKINS.lcd, 'Drag the falling blocks, tap to turn them, clear the lines.', '#blocks #retro #puzzle', 9.1e9, 2.8e9, 940e6, 'blocks'),
    mk(makeSweeper(SKINS.arctic), 'Sweeper', SKINS.arctic, 'Dig up the safe squares. The numbers tell you how many mines are next to them.', '#minesweeper #logic #classic', 5.3e9, 1.5e9, 380e6, 'sweeper'),
    mk(makeFour(SKINS.park, { mp: true, park: true }), 'Drop Four', SKINS.park, 'Drop discs and connect four before the computer does, or tap PLAY A FRIEND for 1v1 online.', '#connect4 #strategy #versus #1v1', 6.4e9, 1.8e9, 520e6, 'four'),
    mk(makeShooter(SKINS.ember), 'Void Run', SKINS.ember, 'Fly through the void. Shoot everything. Grab the gun upgrades.', '#shooter #space #arcade', 8.4e9, 2.5e9, 790e6, 'shooter'),
    mk(makePutt(SKINS.lawn), 'Putt', SKINS.lawn, 'Six holes of mini golf. Pull back, let go, sink it.', '#minigolf #golf #chill', 4.1e9, 960e6, 210e6, 'putt'),
    mk(makeClicker(SKINS.bubblegum), 'Greg Clicker', SKINS.bubblegum, 'Tap Greg to earn galaxies. Buy interns, servers and satellites to earn while you sleep.', '#clicker #idle #addicting', 13.7e9, 5.3e9, 2.4e9, 'clicker'),
    mk(makeCrush(SKINS.crayon), 'Crush', SKINS.crayon, 'Swap the gems and match three. 20 moves. Chain combos for big points.', '#match3 #puzzle #satisfying', 10.2e9, 3.4e9, 1.2e9, 'crush'),
    mk(makeMunch(SKINS.arcade), 'Munch', SKINS.arcade, 'Eat every dot in the maze. Big dots let you chase the ghosts for a bit.', '#maze #arcade #retro', 7.9e9, 2.3e9, 690e6, 'munch')
  );

