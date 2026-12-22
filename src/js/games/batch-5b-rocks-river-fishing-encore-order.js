  /* ===== stage 5b: rocks, river hop, fishing, encore, order up ===== */


  function makeRiver(sk) {
    const COLS = 9;
    return Object.assign({
      sk, hold: true, title: 'Log Hop', how: 'Tap above, below, left or right of the frog to hop. Dodge cars, ride logs.',
      state: 'ready', score: 0, best: 0, lives: 3, dead: 0, shake: 0, flash: 0, floats: [], fr: 0, fc: 4, fx: 0, lanes: [], maxRow: 0, t: 0, ride: null, hopT: 0, goals: 0,
      geom() { this.rows = 11; this.cs = Math.floor(Math.min(this.w / COLS, (this.h - 50) / this.rows)); this.gx = Math.floor((this.w - this.cs * COLS) / 2); this.gy = this.h - this.cs * this.rows - 8; },
      layout() { this.geom(); },
      mkLanes() { const L = []; for (let r = 0; r < 11; r++) { let type = 'safe'; if (r >= 1 && r <= 4) type = 'road'; else if (r >= 6 && r <= 9) type = 'river'; if (r === 0 || r === 5) type = 'safe'; if (r === 10) type = 'goal'; const lane = { r, type, items: [], v: 0 }; if (type === 'road' || type === 'river') { lane.v = (rand(0.9, 1.9) + r * 0.05) * (r % 2 ? 1 : -1) * this.cs * (type === 'road' ? 1.5 : 0.9); const gap = type === 'road' ? rand(3.2, 5.2) : rand(2.8, 4); const len = type === 'road' ? 1 : Math.floor(rand(2, 4)); for (let x = rand(0, 2); x < COLS + 6; x += gap + len) lane.items.push({ x: x * this.cs, len: len * this.cs }); lane.span = (COLS + 8) * this.cs; } L.push(lane); } return L; },
      reset() { this.geom(); this.lanes = this.mkLanes(); this.fr = 0; this.fc = 4; this.fx = this.fc * this.cs + this.cs / 2; this.maxRow = 0; this.score = 0; this.lives = 3; this.ride = null; this.floats = []; this.t = 0; this.goals = 0; this.state = 'ready'; },
      enter() { this.reset(); },
      hop(dr, dc) { if (this.state !== 'run') return; const nr = clamp(this.fr + dr, 0, 10); this.fr = nr; this.fx = clamp(this.fx + dc * this.cs, this.cs / 2, COLS * this.cs - this.cs / 2); sfx([392, 440, 523, 587, 659, 784][nr % 6], 0.25, 0.03, 'sine'); if (nr > this.maxRow) { this.maxRow = nr; this.score += 10; this.best = Math.max(this.best, this.score); } if (nr === 10) { this.goals++; this.score += 50; this.best = Math.max(this.best, this.score); this.floats.push({ t: 'Made it! +50', x: this.w / 2, y: this.gy + 10, age: 0, c: 'good' }); JING('coin'); this.fr = 0; this.fx = (COLS / 2) * this.cs; this.maxRow = 0; this.lanes = this.mkLanes(); this.lanes.forEach(l => { l.v *= 1 + this.goals * 0.15; }); } },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e), fx = this.gx + this.fx, fy = this.gy + (10 - this.fr) * this.cs + this.cs / 2, dx = p[0] - fx, dy = p[1] - fy; if (Math.abs(dx) > Math.abs(dy)) this.hop(0, dx > 0 ? 1 : -1); else this.hop(dy < 0 ? 1 : -1, 0); }); },
      key(e) { if (this.state !== 'run' || e.type !== 'keydown') return false; if (e.code === 'ArrowUp') this.hop(1, 0); else if (e.code === 'ArrowDown') this.hop(-1, 0); else if (e.code === 'ArrowLeft') this.hop(0, -1); else if (e.code === 'ArrowRight') this.hop(0, 1); else return false; return true; },
      die(label) { this.fr = 0; this.fx = (COLS / 2) * this.cs; this.maxRow = 0; buzz(30); sfx(262, 0.5, 0.04, 'sine'); sfx(196, 0.7, 0.03, 'sine'); this.hurt(label, this.gx + this.fx, this.gy + 10 * this.cs); },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt; const cs = this.cs;
        this.lanes.forEach(l => { l.items.forEach(it => { it.x += l.v * dt; if (l.v > 0 && it.x > l.span - 2 * cs) it.x -= l.span; if (l.v < 0 && it.x < -it.len - 2 * cs) it.x += l.span; }); });
        const ln = this.lanes[this.fr]; if (!ln) return; const fl = this.fx - cs * 0.3, fr_ = this.fx + cs * 0.3;
        if (ln.type === 'road') { if (ln.items.some(it => fr_ > it.x && fl < it.x + it.len)) this.die('Splat'); }
        else if (ln.type === 'river') { const lg = ln.items.find(it => this.fx > it.x && this.fx < it.x + it.len); if (lg) { this.fx += ln.v * dt; if (this.fx < 0 || this.fx > COLS * cs) this.die('Swept away'); } else this.die('Splash'); }
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs; drawBg(c, w, this.h);
        this.lanes.forEach(l => { const Y = this.gy + (10 - l.r) * cs; c.fillStyle = l.type === 'road' ? sk.pal[3] : l.type === 'river' ? sk.pal[2] : l.type === 'goal' ? sk.good : sk.panel; c.fillRect(this.gx, Y, cs * COLS, cs); if (l.type === 'road') { c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < COLS; i++) c.fillRect(this.gx + i * cs + cs * 0.2, Y + cs - 2, cs * 0.6, 2); }
          l.items.forEach(it => { const x = this.gx + it.x; if (x + it.len < this.gx || x > this.gx + cs * COLS) return; c.save(); c.beginPath(); c.rect(this.gx, Y, cs * COLS, cs); c.clip(); if (l.type === 'road') { box(c, x + 2, Y + cs * 0.18, it.len - 4, cs * 0.64, { fill: sk.pal[(l.r + 1) % 3], r: 5, hard: 0, soft: 0, lw: sk.lw ? 2 : 0 }); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(x + (l.v > 0 ? it.len * 0.62 : it.len * 0.12), Y + cs * 0.26, it.len * 0.26, cs * 0.2); } else { box(c, x, Y + cs * 0.16, it.len, cs * 0.68, { fill: sk.pal[1], r: cs * 0.3, hard: 0, soft: 0, lw: sk.lw ? 2 : 0 }); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; for (let k = 1; k < it.len / cs; k++) { c.beginPath(); c.moveTo(x + k * cs, Y + cs * 0.2); c.lineTo(x + k * cs, Y + cs * 0.8); c.stroke(); } } c.restore(); }); });
        if (this.state !== 'dead') { const X = this.gx + this.fx, Y = this.gy + (10 - this.fr) * cs + cs / 2; dot(c, X, Y + 2, cs * 0.34, '#2e8b3a', { lw: sk.lw ? 2 : 0 }); dot(c, X - cs * 0.14, Y - cs * 0.2, cs * 0.12, '#fff', { lw: 0 }); dot(c, X + cs * 0.14, Y - cs * 0.2, cs * 0.12, '#fff', { lw: 0 }); dot(c, X - cs * 0.14, Y - cs * 0.2, cs * 0.05, '#000', { lw: 0 }); dot(c, X + cs * 0.14, Y - cs * 0.2, cs * 0.05, '#000', { lw: 0 }); }
        txt(c, String(this.score), 16, 26, 26, sk.fg, 'left'); txt(c, 'HOME x' + this.goals, w / 2, 22, 12, sk.dim, 'center', MONO); for (let i = 0; i < this.lives; i++) dot(c, w - 18 - i * 20, 26, 7, '#2e8b3a', { lw: 0 });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }


  function makeEncore(sk) {
    const LANES = 4;
    return Object.assign({
      sk, hold: true, title: 'Encore', how: 'Tap the lane as each note hits the line. Keep your combo alive.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], notes: [], t: 0, combo: 0, maxc: 0, hp: 1, glow: [0, 0, 0, 0], total: 0, hit: 0, bpm: 120, nextBeat: 0, beatN: 0, seed: 0,
      geom() { this.ly = this.h - 80; this.lw = this.w / LANES; this.speed = this.h * 0.8; },
      layout() { this.geom(); },
      reset() { this.geom(); this.notes = []; this.t = 0; this.combo = 0; this.maxc = 0; this.hp = 1; this.score = 0; this.total = 0; this.hit = 0; this.beatN = 0; this.nextBeat = 0.8; this.glow = [0, 0, 0, 0]; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      press(l) {
        if (this.state !== 'run') return; this.glow[l] = 0.2; let best = null, bd = 1e9; this.notes.forEach(n => { if (n.l === l && !n.done) { const d = Math.abs(n.y - this.ly); if (d < bd) { bd = d; best = n; } } });
        if (!best || bd > 70) { this.combo = 0; this.hp = Math.max(0, this.hp - 0.03); sfx(120, 0.06, 0.04, 'square'); if (this.hp <= 0) this.finish(); return; }
        best.done = true; const q = bd < 18 ? 'PERFECT' : bd < 40 ? 'GOOD' : 'OK', pts = (q === 'PERFECT' ? 100 : q === 'GOOD' ? 60 : 25) * (1 + Math.floor(this.combo / 10) * 0.5); this.combo++; this.maxc = Math.max(this.maxc, this.combo); this.hit++; this.score += Math.round(pts); this.best = Math.max(this.best, this.score); this.hp = Math.min(1, this.hp + 0.015);
        this.floats.push({ t: q, x: l * this.lw + this.lw / 2, y: this.ly - 30, age: 0, c: q === 'OK' ? 'bad' : 'good' }); sfx([392, 494, 587, 698][l] * (q === 'PERFECT' ? 1.5 : 1), 0.12, 0.07, 'triangle');
      },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.press(clamp(Math.floor(ptrPos(cv, e)[0] / this.lw), 0, LANES - 1)); }); },
      key(e) { if (e.type !== 'keydown') return false; const m = { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 }[e.code]; if (m == null) return false; this.press(m); return true; },
      tick(dt) {
        this.decay(dt); this.glow = this.glow.map(g => Math.max(0, g - dt)); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt;
        const bpm = 110 + Math.min(70, this.t * 1.4), beat = 60 / bpm; if (this.t >= this.nextBeat) { this.nextBeat += beat / 2; this.beatN++; const dens = Math.min(0.75, 0.3 + this.t / 120); const r = ((this.beatN * 2654435761 >>> 0) % 1000) / 1000; if (r < dens) { const l = (this.beatN * 7 + Math.floor(r * 100)) % LANES; this.notes.push({ l, y: -20, done: false }); if (r < dens * 0.18 && this.t > 20) this.notes.push({ l: (l + 2) % LANES, y: -20, done: false }); } }
        const sp = this.speed * (1 + Math.min(0.5, this.t / 150)); this.notes.forEach(n => { n.y += sp * dt; if (!n.done && n.y > this.ly + 70) { n.done = true; n.miss = true; this.combo = 0; this.hp = Math.max(0, this.hp - 0.09); this.total++; this.floats.push({ t: 'MISS', x: n.l * this.lw + this.lw / 2, y: this.ly - 30, age: 0, c: 'bad' }); this.flash = 0.2; if (this.hp <= 0) { this.msg = 'Max combo ' + this.maxc; this.finish(); this.msg = 'Max combo ' + this.maxc; } } else if (n.done && !n.miss && !n.cnt) { n.cnt = 1; this.total++; } });
        this.notes = this.notes.filter(n => n.y < this.h + 40 && !(n.done && !n.miss));
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK; drawBg(c, w, h);
        for (let l = 0; l < LANES; l++) { c.fillStyle = 'rgba(255,255,255,' + (0.04 + this.glow[l] * 0.9) + ')'; c.fillRect(l * this.lw, 0, this.lw, h); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(l * this.lw, 0, 1.5, h); }
        c.fillStyle = sk.fg; c.fillRect(0, this.ly - 2, w, 4); for (let l = 0; l < LANES; l++) { c.strokeStyle = sk.pal[l]; c.lineWidth = 3; c.strokeRect(l * this.lw + 8, this.ly - 16, this.lw - 16, 32); }
        this.notes.forEach(n => { if (n.done && !n.miss) return; const x = n.l * this.lw + 8; c.globalAlpha = n.miss ? 0.3 : 1; box(c, x, n.y - 14, this.lw - 16, 28, { fill: sk.pal[n.l], r: Math.min(sk.r + 4, 12), hard: 0, soft: 0, lw: sk.lw ? 2 : 0 }); c.globalAlpha = 1; });
        txt(c, String(this.score), 16, 26, 28, sk.fg, 'left'); if (this.combo > 2) txt(c, this.combo + ' combo', w / 2, h * 0.3, 24 + Math.min(14, this.combo * 0.2), sk.pal[1], 'center');
        box(c, 16, 44, w - 32, 8, { fill: 'rgba(255,255,255,.15)', r: 4, hard: 0, soft: 0, lw: 0 }); box(c, 16, 44, Math.max(6, (w - 32) * this.hp), 8, { fill: this.hp < 0.3 ? sk.bad : sk.good, r: 4, hard: 0, soft: 0, lw: 0 });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }


  skin('void', { bg: ['#05050f', '#0b0b24'], pat: 'speck', patc: 'rgba(255,255,255,.08)', fg: '#e8ecff', dim: '#7a82b8', panel: '#15163a', pfg: '#e8ecff', dark: true, line: '#aab4ff', lw: 1.5, r: 3, glow: 6, pal: ['#ff4d6d', '#ffd166', '#7ae582', '#4cc9f0'], good: '#7ae582', bad: '#ff4d6d', font: '"Orbitron","Impact",sans-serif', fw: 700, fs: 0.9, mono: '"Share Tech Mono","Courier New",monospace', mw: 400, ms: 1, dcase: 'upper', veil: 'rgba(5,5,15,.84)', vfg: '#e8ecff', slide: '#05050f', sbgc: '#05050f', sfg: '#e8ecff', sdim: '#8a92c8', stag: '#4cc9f0', tsize: 24, tfw: 700, tls: '.08em', tcase: 'uppercase', frame: 'box-shadow:0 0 0 2px #4cc9f0,0 0 26px rgba(76,201,240,.35)' });
  skin('pond', { bg: ['#9ad65b', '#7cc043'], pat: 'dots', patc: 'rgba(255,255,255,.12)', fg: '#1d3a12', dim: '#4f7a33', panel: '#e9f7c8', pfg: '#1d3a12', line: '#1d3a12', lw: 3, hard: 4, sh: '#1d3a12', r: 14, pal: ['#e8505b', '#f2c14e', '#3b9edb', '#c7b9ff'], good: '#2e8b3a', bad: '#d1344a', font: '"Fredoka","Arial Rounded MT Bold",sans-serif', fw: 700, fs: 1, mono: '"Nunito","Courier New",monospace', mw: 800, ms: 0.9, veil: 'rgba(124,192,67,.85)', vfg: '#1d3a12', slide: '#1d3a12', sbgc: '#1d3a12', sfg: '#eaffd0', sdim: '#a5cf7e', stag: '#f2c14e', tsize: 27, tfw: 700, tls: '0', frame: 'border-radius:22px;box-shadow:0 0 0 3px #1d3a12,6px 6px 0 3px #3f7a22' });
  skin('deep', { bg: ['#9fe2ff', '#1b6ca8'], pat: 'none', patc: 'rgba(255,255,255,.1)', fg: '#ffffff', dim: '#bfe6ff', panel: '#0f4c81', pfg: '#ffffff', dark: true, line: '#ffffff', lw: 0, soft: 8, shc: 'rgba(0,40,90,.4)', r: 14, pal: ['#ff7b54', '#ffd166', '#06d6a0', '#2a6fdb'], good: '#06d6a0', bad: '#ff5e5b', font: '"Baloo 2","Trebuchet MS",sans-serif', fw: 800, fs: 1, mono: '"Nunito","Courier New",monospace', mw: 800, ms: 0.9, veil: 'rgba(15,76,129,.85)', vfg: '#ffffff', slide: '#0f4c81', sbgc: '#0f4c81', sfg: '#ffffff', sdim: '#bfe6ff', stag: '#ffd166', tsize: 27, tfw: 800, tls: '0', frame: 'border-radius:24px;box-shadow:0 12px 30px rgba(0,60,120,.45)' });
  skin('neon', { bg: ['#12001f', '#2a0a47'], pat: 'grid', patc: 'rgba(255,60,200,.12)', fg: '#ffe8ff', dim: '#b06ad0', panel: '#3a0f60', pfg: '#ffe8ff', dark: true, line: '#ff3cc8', lw: 2, r: 8, glow: 10, pal: ['#ff3cc8', '#3cf2ff', '#ffe83c', '#7dff6a'], good: '#7dff6a', bad: '#ff3c5a', font: '"Monoton","Impact",sans-serif', fw: 400, fs: 0.9, mono: '"Space Mono","Courier New",monospace', mw: 700, ms: 0.88, dcase: 'upper', veil: 'rgba(18,0,31,.85)', vfg: '#ffe8ff', slide: '#12001f', sbgc: '#12001f', sfg: '#ffe8ff', sdim: '#c690e6', stag: '#3cf2ff', tsize: 25, tfw: 400, tls: '.05em', tcase: 'uppercase', frame: 'box-shadow:0 0 0 2px #ff3cc8,0 0 28px rgba(255,60,200,.45)' });
  skin('diner', { bg: ['#f6efe0', '#ece1c8'], pat: 'checks', patc: 'rgba(214,40,57,.1)', fg: '#2b2118', dim: '#8d7a62', panel: '#fffaf0', pfg: '#2b2118', line: '#2b2118', lw: 2.5, hard: 3, sh: '#d62839', r: 6, pal: ['#d62839', '#2a9d8f', '#f4a261', '#264653'], good: '#2a9d8f', bad: '#d62839', font: '"Bungee","Impact",sans-serif', fw: 400, fs: 0.82, mono: '"Courier Prime","Courier New",monospace', mw: 700, ms: 0.92, dcase: 'upper', veil: 'rgba(246,239,224,.86)', vfg: '#2b2118', slide: '#d62839', sbgc: '#d62839', sfg: '#fffaf0', sdim: '#ffd3d6', stag: '#ffe8a3', tsize: 24, tfw: 400, tls: '.02em', tcase: 'uppercase', frame: 'border-radius:14px;box-shadow:0 0 0 3px #2b2118,6px 6px 0 3px #d62839' });

  NEW_SLIDES.push(
    mk(makeRocks(SKINS.void), 'Space Rocks', SKINS.void, 'Fly with one thumb, the guns fire themselves. Stone, ice, gold and lava rocks, saucers full of weapons, and MAMA ROCK every fifth wave.', '#asteroids #space #shooter', 6.2e9, 1.5e9, 410e6, 'rocks'),
    mk(makeRiver(SKINS.pond), 'Log Hop', SKINS.pond, 'Cross the road, hop the river, make it home. The frog is counting on you.', '#frogger #hop #classic', 7.1e9, 1.9e9, 520e6, 'river'),
    mk(makeFishing(SKINS.deep), 'Fishing', SKINS.deep, 'Dodge everything on the way down, grab everything on the way up. Sell the catch, buy a longer line, find all 16 fish. Something is glowing at 500 metres.', '#fishing #chill #ocean', 3.9e9, 840e6, 190e6, 'fishing'),
    mk(makeEncore(SKINS.neon), 'Encore', SKINS.neon, 'Four lanes, notes falling, tempo rising. Hold your combo.', '#rhythm #music #combo', 9.3e9, 3.1e9, 970e6, 'encore'),
    mk(makeOrder(SKINS.diner), 'Order Up', SKINS.diner, 'Run a burger stand. Grill the patties, stack what they drew, serve before they lose it. New ingredients and an upgrade every day.', '#cooking #diner #rush', 5.4e9, 1.4e9, 360e6, 'kitchen')
  );

