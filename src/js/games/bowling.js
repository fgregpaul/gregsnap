  /* --- Bowling --- */
  function makeBowling(sk) {
    return Object.assign({
      sk, hold: true, title: 'Bowling', how: 'Slide the ball, then flick it up the lane. 5 frames, 2 rolls each.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], pins: [], ball: null, frame: 1, roll: 1, phase: 'aim', bx: 0, down: null, wait: 0, fscore: [], lastPins: 0,
      geom() { const w = this.w, h = this.h; this.lx = w * 0.14; this.lw = w * 0.72; this.top = 70; this.bot = h - 70; this.rb = this.bot - 20; },
      layout() { this.geom(); },
      setPins() { this.pins = []; const w = this.w, cx = w / 2, y0 = this.top + 56; let id = 0; for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) this.pins.push({ x: cx + (k - r / 2) * 22, y: y0 + r * 19, vx: 0, vy: 0, down: false, ox: cx + (k - r / 2) * 22, oy: y0 + r * 19, a: 1, id: id++ }); },
      reset() { this.geom(); this.setPins(); this.frame = 1; this.roll = 1; this.score = 0; this.phase = 'aim'; this.bx = this.w / 2; this.ball = null; this.fscore = []; this.floats = []; this.wait = 0; this.state = 'ready'; },
      enter() { this.reset(); },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.phase !== 'aim' || this.state !== 'run') return; const p = ptrPos(cv, e); this.down = { x: p[0], y: p[1], t: performance.now(), bx: this.bx, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (!this.down) return; const p = ptrPos(cv, e), dx = p[0] - this.down.x, dy = p[1] - this.down.y; if (dy > -24) { this.bx = clamp(this.down.bx + dx, this.lx + 18, this.lx + this.lw - 18); this.down.lastx = p[0]; this.down.lasty = p[1]; this.down.lt = performance.now(); } this.cur = p; });
        const up = e => { if (!this.down) return; const p = ptrPos(cv, e), d = this.down; this.down = null; const dy = p[1] - d.lasty, dx = p[0] - d.lastx, dt = Math.max(1, performance.now() - d.lt); if (!(dy < -24) && !(d.lasty - p[1] > 24)) return; const rise = d.lasty - p[1], T = Math.max(30, performance.now() - d.lt); const sp = clamp(rise / T * 1000, 300, 1400); this.throwBall(sp, (p[0] - d.lastx) / Math.max(1, rise) * 0.5); };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { this.down = null; });
      },
      key(e) { if (this.state !== 'run' || e.type !== 'keydown') return false; if (this.phase === 'aim') { if (e.code === 'ArrowLeft') this.bx = Math.max(this.lx + 18, this.bx - 14); else if (e.code === 'ArrowRight') this.bx = Math.min(this.lx + this.lw - 18, this.bx + 14); else if (e.code === 'Space' || e.code === 'ArrowUp') this.throwBall(950 + rand(-80, 80), rand(-0.05, 0.05)); else return false; return true; } return false; },
      throwBall(sp, curve) { if (this.phase !== 'aim') return; this.ball = { x: this.bx, y: this.rb, vx: clamp(curve * sp * 0.4, -120, 120), vy: -sp, spin: curve * 40 }; this.phase = 'roll'; sfx(120, 0.4, 0.05, 'sine'); },
      knocked() { return this.pins.filter(p => p.down).length; },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.phase === 'roll' || this.phase === 'settle') {
          const steps = 4, h2 = dt / steps;
          for (let s = 0; s < steps; s++) {
            const b = this.ball; if (b && this.phase === 'roll') { b.x += b.vx * h2; b.y += b.vy * h2; b.vx += b.spin * h2; if (b.x < this.lx + 12) { b.x = this.lx + 12; b.vx = 0; } if (b.x > this.lx + this.lw - 12) { b.x = this.lx + this.lw - 12; b.vx = 0; } if (b.y < this.top - 20) { this.ball = null; this.phase = 'settle'; this.wait = 1.6; } }
            const bl = this.ball;
            if (bl) this.pins.forEach(p => { const dx = p.x - bl.x, dy = p.y - bl.y, d = Math.hypot(dx, dy), R = 15 + 8; if (d < R && d > 0.01) { const nx = dx / d, ny = dy / d, rel = (bl.vx * nx + bl.vy * ny); p.x = bl.x + nx * R; p.y = bl.y + ny * R; p.vx += nx * Math.max(160, rel * 0.9) + rand(-30, 30); p.vy += ny * Math.max(160, rel * 0.9); bl.vy *= 0.97; if (!p.down) { p.down = true; sfx(300 + rand(0, 200), 0.08, 0.07, 'square'); } } });
            for (let i = 0; i < this.pins.length; i++) { const a = this.pins[i]; a.x += a.vx * h2; a.y += a.vy * h2; a.vx *= 1 - 1.6 * h2; a.vy *= 1 - 1.6 * h2; if (a.x < this.lx + 8) { a.x = this.lx + 8; a.vx = Math.abs(a.vx) * 0.5; } if (a.x > this.lx + this.lw - 8) { a.x = this.lx + this.lw - 8; a.vx = -Math.abs(a.vx) * 0.5; } if (a.y < this.top + 4) { a.y = this.top + 4; a.vy = Math.abs(a.vy) * 0.5; }
              for (let j = i + 1; j < this.pins.length; j++) { const b2 = this.pins[j], dx = b2.x - a.x, dy = b2.y - a.y, d = Math.hypot(dx, dy); if (d < 17 && d > 0.01) { const nx = dx / d, ny = dy / d, ov = 17 - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b2.x += nx * ov / 2; b2.y += ny * ov / 2; const rv = (a.vx - b2.vx) * nx + (a.vy - b2.vy) * ny; if (rv > 0) { a.vx -= rv * nx; a.vy -= rv * ny; b2.vx += rv * nx; b2.vy += rv * ny; if (Math.hypot(a.vx, a.vy) > 40 && !b2.down) { b2.down = true; sfx(280 + rand(0, 160), 0.06, 0.05, 'square'); } if (Math.hypot(b2.vx, b2.vy) > 40 && !a.down) a.down = true; } } } }
          }
          if (this.phase === 'settle') { this.wait -= dt; if (this.wait <= 0) this.endRoll(); }
        }
        if (this.phase === 'between') { this.wait -= dt; if (this.wait <= 0) { this.phase = 'aim'; this.bx = this.w / 2; } }
      },
      endRoll() {
        const n = this.knocked(), standing = this.pins.filter(p => !p.down), got = n - this.lastPins; let pts = got; if (n === 10) pts += this.roll === 1 ? 10 : 5; this.score += pts; this.best = Math.max(this.best, this.score);
        this.floats.push({ t: n === 10 ? (this.roll === 1 ? 'STRIKE! +' + pts : 'SPARE! +' + pts) : '+' + pts, x: this.w / 2, y: this.h * 0.35, age: 0, c: n === 10 ? 'good' : got ? 'good' : 'bad' }); if (n === 10) JING('win');
        if (n === 10 || this.roll === 2) { this.frame++; this.roll = 1; this.lastPins = 0; if (this.frame > 5) { this.msg = 'Final score ' + this.score; this.state = 'dead'; this.dead = 0; JING(this.score > 40 ? 'win' : 'over'); return; } this.setPins(); } else { this.roll = 2; this.lastPins = n; this.pins = this.pins.filter(p => !p.down).map(p => { p.x = p.ox; p.y = p.oy; p.vx = p.vy = 0; return p; }); }
        this.ball = null; this.phase = 'between'; this.wait = 0.6;
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK;
        drawBg(c, w, h);
        c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(this.lx - 14, this.top, this.lw + 28, this.bot - this.top + 12); c.fillStyle = sk.pal[3]; c.fillRect(this.lx, this.top, this.lw, this.bot - this.top + 12); c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 8; i++) c.fillRect(this.lx + (i + 0.5) * this.lw / 8 - 1, this.top, 2, this.bot - this.top + 12);
        c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(this.lx - 14, this.top, 14, this.bot - this.top + 12); c.fillRect(this.lx + this.lw, this.top, 14, this.bot - this.top + 12);
        this.pins.forEach(p => { c.globalAlpha = p.down ? 0.45 : 1; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(p.x + 2, p.y + 3, 8, 6, 0, 0, TAU); c.fill(); dot(c, p.x, p.y, 8, '#fbf8f0', { lw: sk.lw ? 1.5 : 0 }); c.fillStyle = sk.bad; c.fillRect(p.x - 7, p.y - 2, 14, 2.5); c.globalAlpha = 1; });
        const b = this.ball || (this.phase === 'aim' ? { x: this.bx, y: this.rb } : null);
        if (b) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b.x + 3, b.y + 4, 14, 12, 0, 0, TAU); c.fill(); dot(c, b.x, b.y, 14, sk.pal[1], { lw: sk.lw ? 2 : 0 }); [[-4, -4], [2, -6], [-1, -1]].forEach(q => dot(c, b.x + q[0], b.y + q[1], 2, '#111', { lw: 0 })); }
        if (this.phase === 'aim' && this.state === 'run') { c.strokeStyle = 'rgba(255,255,255,.7)'; c.setLineDash([4, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(this.bx, this.rb - 18); c.lineTo(this.bx, this.top + 40); c.stroke(); c.setLineDash([]); }
        txt(c, 'FRAME ' + Math.min(5, this.frame) + '/5  ROLL ' + this.roll, 14, 24, 13, sk.fg, 'left', MONO); txt(c, String(this.score), w - 14, 28, 26, sk.fg, 'right');
        txt(c, this.phase === 'aim' ? 'slide to aim, flick up to bowl' : '', w / 2, h - 20, 11, sk.dim, 'center', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  skin('wood', {
    bg: ['#d9a066', '#c68a4f'], pat: 'stripes', patc: 'rgba(90,50,20,.08)', fg: '#3a2210', dim: '#8a5a30', panel: '#f5e1bf', pfg: '#3a2210',
    line: '#3a2210', lw: 2.5, hard: 3, sh: '#3a2210', r: 8, pal: ['#c0392b', '#2c3e50', '#16a085', '#e8c07a'], good: '#16a085', bad: '#c0392b',
    font: '"Lilita One","Arial Black",sans-serif', fw: 400, fs: 1, mono: '"Courier Prime","Courier New",monospace', mw: 700, ms: 0.92,
    veil: 'rgba(217,160,102,.82)', vfg: '#3a2210',
    slide: '#3a2210', sbgc: '#3a2210', sfg: '#fbe8c8', sdim: '#d9b98a', stag: '#ffd166', tsize: 27, tfw: 400, tls: '.01em',
    frame: 'border-radius:18px;box-shadow:0 0 0 3px #3a2210,6px 6px 0 3px #7a4a22'
  });
  skin('navy', {
    bg: ['#0b2a4a', '#103a63'], pat: 'grid', patc: 'rgba(120,200,255,.12)', fg: '#e8f4ff', dim: '#7fa8cc', panel: '#14436f', pfg: '#e8f4ff', dark: true,
    line: '#7fc8ff', lw: 1.5, r: 4, glow: 4, pal: ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff'], good: '#6bcB77', bad: '#ff6b6b',
    font: '"Oswald","Impact",sans-serif', fw: 500, fs: 1, mono: '"Space Mono","Courier New",monospace', mw: 700, ms: 0.88, dcase: 'upper',
    veil: 'rgba(11,42,74,.82)', vfg: '#e8f4ff',
    slide: '#0b2a4a', sbgc: '#0b2a4a', sfg: '#e8f4ff', sdim: '#9fc3e6', stag: '#ffd93d', tsize: 26, tfw: 500, tls: '.06em', tcase: 'uppercase',
    frame: 'box-shadow:0 0 0 2px #4d96ff,0 0 24px rgba(77,150,255,.3)'
  });
  skin('felt', {
    bg: ['#0f5c3a', '#0a4229'], pat: 'speck', patc: 'rgba(255,255,255,.07)', fg: '#f4ecd0', dim: '#8cc4a0', panel: '#13734a', pfg: '#f4ecd0', dark: true,
    line: '#e8d9a0', lw: 2, soft: 8, shc: 'rgba(0,0,0,.4)', r: 10, pal: ['#e63946', '#f4d35e', '#7bdff2', '#b8f2e6'], good: '#7bdff2', bad: '#e63946',
    font: '"Playfair Display","Georgia",serif', fw: 900, fs: 0.95, mono: '"IBM Plex Mono","Courier New",monospace', mw: 500, ms: 0.9,
    veil: 'rgba(10,66,41,.84)', vfg: '#f4ecd0',
    slide: '#0a4229', sbgc: '#0a4229', sfg: '#f4ecd0', sdim: '#a9d6b8', stag: '#f4d35e', tsize: 27, tfw: 900, tls: '0',
    frame: 'border-radius:20px;box-shadow:0 0 0 3px #e8d9a0,0 12px 26px rgba(0,0,0,.45)'
  });

  NEW_SLIDES.push(
    mk(makeCheckers(SKINS.felt, { mp: true }), 'Checkers', SKINS.felt, 'Classic checkers against the computer or a friend online. Jumps are forced and kings fly both ways.', '#checkers #boardgames #classic #1v1', 4.6e9, 1.2e9, 340e6, 'checkers'),
    mk(makeFleet(SKINS.navy, { mp: true }), 'Fleet', SKINS.navy, 'Hunt the hidden enemy ships while they hunt yours. Sink all five first. PLAY A FRIEND for 1v1 online.', '#battleship #strategy #navy #1v1', 5.9e9, 1.6e9, 460e6, 'fleet'),
    mk(makePinball(SKINS.arcade), 'Pinball', SKINS.arcade, 'A full table: pop bumpers, slingshots, drop targets, a spinner, a secret lock and 3-ball multiball. Left side, left flipper. Right side, right flipper.', '#pinball #arcade #highscore', 8.7e9, 2.7e9, 830e6, 'pinball'),
    mk(makeDarts(SKINS.wood), 'Darts', SKINS.wood, 'Hold to steady your aim, let go to throw. Five rounds, three darts each.', '#darts #aim #bullseye', 3.4e9, 780e6, 160e6, 'darts'),
    mk(makeBowling(SKINS.bubblegum), 'Bowling', SKINS.bubblegum, 'Slide your ball, flick it up the lane and knock them all down.', '#bowling #strike #chill', 4.8e9, 1.1e9, 280e6, 'bowling')
  );

