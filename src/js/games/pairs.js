  /* --- Pairs (memory match) --- */
  function makePairs(sk) {
    const NC = 4, NR = 5;
    return Object.assign({
      sk, hold: true, title: 'Pairs', how: 'Flip two cards. Find all 10 matching pairs.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], cards: [], a: -1, b: -1, wait: 0, moves: 0, t: 0, left: 10,
      geom() { this.cs = Math.floor(Math.min((this.w - 24) / NC, (this.h - 150) / NR)); this.gx = Math.floor((this.w - this.cs * NC) / 2); this.gy = 78; },
      layout() { this.geom(); },
      reset() { this.geom(); const ids = []; for (let i = 0; i < 10; i++) ids.push(i, i); this.cards = shuf(ids).map(id => ({ id, f: 0, up: false, ok: false })); this.a = this.b = -1; this.wait = 0; this.moves = 0; this.t = 0; this.left = 10; this.score = 0; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; if (this.wait > 0 || this.state !== 'run') return; const p = ptrPos(cv, e), x = Math.floor((p[0] - this.gx) / this.cs), y = Math.floor((p[1] - this.gy) / this.cs); if (x < 0 || y < 0 || x >= NC || y >= NR) return;
          const i = y * NC + x, cd = this.cards[i]; if (cd.up || cd.ok) return; cd.up = true; sfx(400, 0.04, 0.03);
          if (this.a < 0) this.a = i; else { this.b = i; this.moves++; const A = this.cards[this.a]; if (A.id === cd.id) { A.ok = cd.ok = true; this.left--; this.a = this.b = -1; this.score += 50; this.floats.push({ t: 'MATCH +50', x: this.w / 2, y: this.h * 0.2, age: 0, c: 'good' }); sfx(700, 0.12, 0.06); buzz(15); this.best = Math.max(this.best, this.score);
            if (this.left <= 0) { this.score += Math.max(0, 200 - this.moves * 6 - Math.floor(this.t)); this.best = Math.max(this.best, this.score); this.msg = 'All matched in ' + this.moves + ' moves!'; this.state = 'dead'; this.dead = 0; sfx(780, 0.4, 0.07); } } else this.wait = 0.75; }
        });
      },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt;
        this.cards.forEach(c => { const tg = c.up || c.ok ? 1 : 0; c.f += clamp(tg - c.f, -dt * 6, dt * 6); });
        if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.cards[this.a].up = false; this.cards[this.b].up = false; this.a = this.b = -1; sfx(220, 0.06, 0.03); } }
      },
      glyph(c, id, x, y, r, f) {
        const sh = id % 5, col = [SK.pal[0], SK.pal[1]][Math.floor(id / 5)]; c.fillStyle = col; c.strokeStyle = SK.line; c.lineWidth = SK.lw ? Math.min(2.5, SK.lw) : 0; c.beginPath();
        if (sh === 0) c.arc(x, y, r, 0, TAU); else if (sh === 1) c.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8); else if (sh === 2) { c.moveTo(x, y - r); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); c.closePath(); } else if (sh === 3) { c.moveTo(x, y - r * 1.1); c.lineTo(x + r, y); c.lineTo(x, y + r * 1.1); c.lineTo(x - r, y); c.closePath(); } else { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr_ = i % 2 ? r * 0.45 : r * 1.05; c.lineTo(x + Math.cos(a) * rr_, y + Math.sin(a) * rr_); } c.closePath(); }
        c.fill(); if (SK.lw) c.stroke();
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs;
        drawBg(c, w, this.h);
        txt(c, 'PAIRS', w / 2, 28, 24, sk.fg, 'center'); txt(c, 'MOVES ' + this.moves, 16, 58, 12, sk.fg, 'left', MONO); txt(c, Math.floor(this.t) + 's', w - 16, 58, 12, sk.fg, 'right', MONO);
        this.cards.forEach((cd, i) => {
          const x = this.gx + (i % NC) * cs + cs / 2, y = this.gy + Math.floor(i / NC) * cs + cs / 2, sx = Math.abs(Math.cos(cd.f * Math.PI)), face = cd.f > 0.5, pad = 5, s = cs - pad * 2;
          c.save(); c.translate(x, y); c.scale(Math.max(0.03, sx), 1);
          if (face) { box(c, -s / 2, -s / 2, s, s, { fill: cd.ok ? sk.bg[1] : sk.panel, r: Math.min(sk.r, 12), hard: 0, soft: 0, lw: sk.lw ? Math.min(2, sk.lw) : 0 }); this.glyph(c, cd.id, 0, 0, s * 0.27); }
          else { box(c, -s / 2, -s / 2, s, s, { fill: sk.pal[2], r: Math.min(sk.r, 12), hard: Math.min(sk.hard, 3), soft: Math.min(sk.soft, 8), lw: sk.lw }); c.globalAlpha = 0.35; txt(c, '?', 0, 1, s * 0.5, onC(sk.pal[2]), 'center'); c.globalAlpha = 1; }
          c.restore();
        });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  skin('asphalt', {
    bg: ['#58a05a', '#4c8f50'], pat: 'speck', patc: 'rgba(255,255,255,.12)', fg: '#ffffff', dim: '#4b4f55', panel: '#ffffff', pfg: '#222222',
    line: '#222222', lw: 2, hard: 3, sh: '#1b1b1b', r: 8, pal: ['#e63946', '#ffc300', '#2b8cff', '#ff8c1a'], good: '#2a9d4a', bad: '#e63946',
    font: '"Anton","Impact",sans-serif', fw: 400, fs: 1, mono: '"Archivo","Arial",sans-serif', mw: 800, ms: 0.9, dcase: 'upper',
    veil: 'rgba(30,60,30,.8)', vfg: '#ffffff',
    slide: '#ffc300', sbgc: '#ffc300', sfg: '#1b1b1b', sdim: '#4a3b00', stag: '#c1121f', tsize: 28, tfw: 400, tls: '.03em', tcase: 'uppercase',
    frame: 'border-radius:22px;box-shadow:0 0 0 4px #1b1b1b,0 12px 24px rgba(0,0,0,.4)'
  });
  skin('desert', {
    bg: ['#f3d7a4', '#e7b97a'], pat: 'speck', patc: 'rgba(120,60,20,.14)', fg: '#4a2410', dim: '#a6683a', panel: '#fff1d6', pfg: '#4a2410',
    line: '#4a2410', lw: 2.5, hard: 3, sh: '#4a2410', r: 6, pal: ['#c8553d', '#2b9eb3', '#588157', '#f2a541'], good: '#588157', bad: '#c8553d',
    font: '"Righteous","Arial Black",sans-serif', fw: 400, fs: 0.95, mono: '"Space Mono","Courier New",monospace', mw: 700, ms: 0.88,
    veil: 'rgba(243,215,164,.82)', vfg: '#4a2410',
    slide: '#c8553d', sbgc: '#c8553d', sfg: '#fff1d6', sdim: '#ffd9b3', stag: '#ffe08a', tsize: 25, tfw: 400, tls: '.01em',
    frame: 'border-radius:16px;box-shadow:0 0 0 3px #4a2410,6px 6px 0 3px #8a4a26'
  });
  skin('ocean', {
    bg: ['#0e4d64', '#0a2e45'], pat: 'dots', patc: 'rgba(160,240,255,.1)', fg: '#e6fbff', dim: '#79c4d6', panel: '#12627c', pfg: '#e6fbff', dark: true,
    line: '#a8f1ff', lw: 2, soft: 12, shc: 'rgba(0,0,0,.35)', r: 16, pal: ['#ff7b54', '#ffd166', '#2ec4b6', '#9b5de5'], good: '#2ec4b6', bad: '#ff7b54',
    font: '"Bricolage Grotesque","Arial",sans-serif', fw: 800, fs: 0.98, mono: '"DM Mono","Courier New",monospace', mw: 500, ms: 0.92,
    veil: 'rgba(10,46,69,.8)', vfg: '#e6fbff',
    slide: '#0a2e45', sbgc: '#0a2e45', sfg: '#e6fbff', sdim: '#9fd8e6', stag: '#ffd166', tsize: 22, tfw: 800, tls: '-.02em',
    frame: 'border-radius:30px;box-shadow:0 0 0 2px #2c8aa6,0 14px 30px rgba(0,30,50,.5)'
  });
  skin('beige', {
    bg: ['#d8d2bd', '#c9c2a8'], pat: 'grid', patc: 'rgba(60,50,30,.08)', fg: '#2d2a22', dim: '#777060', panel: '#ece6d2', pfg: '#2d2a22',
    line: '#2d2a22', lw: 2, hard: 3, sh: '#6b6552', r: 3, pal: ['#2a6fdb', '#d9382f', '#2e9e55', '#e0a800'], good: '#2e9e55', bad: '#d9382f',
    font: '"IBM Plex Sans","Arial",sans-serif', fw: 600, fs: 0.95, mono: '"IBM Plex Mono","Courier New",monospace', mw: 500, ms: 0.95,
    veil: 'rgba(216,210,189,.84)', vfg: '#2d2a22',
    slide: '#ece6d2', sbgc: '#ece6d2', sfg: '#2d2a22', sdim: '#6b6552', stag: '#2a6fdb', tsize: 21, tfw: 600, tls: '-.01em',
    frame: 'border-radius:10px;box-shadow:0 0 0 3px #a59d82,0 0 0 5px #2d2a22,0 12px 22px rgba(40,30,10,.4)'
  });

  NEW_SLIDES.push(
    mk(makeTD(SKINS.desert), 'Pop Defense', SKINS.desert, 'Pop every balloon before it escapes. Six towers, two upgrade paths each, 40 rounds, blimps and a Titan on round 40.', '#towerdefense #balloons #strategy', 6.8e9, 1.9e9, 580e6, 'td'),
    mk(makeRoad(SKINS.asphalt), 'Road Rush', SKINS.asphalt, 'Weave through traffic as fast as you can. Close calls give bonus points.', '#driving #racing #endless', 9.3e9, 2.9e9, 880e6, 'road'),
    mk(makeTypeRush(SKINS.beige), 'Type Rush', SKINS.beige, 'Type the falling words before they hit the line.', '#typing #speed #brain', 3.9e9, 840e6, 190e6, 'type'),
    mk(makePairs(SKINS.ocean), 'Pairs', SKINS.ocean, 'Flip two cards at a time and find all ten matching pairs.', '#memory #cards #chill', 2.8e9, 530e6, 96e6, 'pairs')
  );

