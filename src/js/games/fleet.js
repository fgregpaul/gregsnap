  /* --- Fleet (battleship-style) --- */
  function makeFleet(sk, opt) {
    const N = 8, N_ = N, LENS = [4, 3, 3, 2, 2];
    const place = () => { const grid = []; for (let r = 0; r < N; r++) grid.push(new Array(N).fill(-1)); const ships = []; LENS.forEach((L, id) => { for (let t = 0; t < 200; t++) { const h = Math.random() < 0.5, r = Math.floor(rand(0, h ? N : N - L + 1)), c = Math.floor(rand(0, h ? N - L + 1 : N)); const cells = []; for (let i = 0; i < L; i++) cells.push([h ? r : r + i, h ? c + i : c]); if (cells.every(q => grid[q[0]][q[1]] < 0)) { cells.forEach(q => { grid[q[0]][q[1]] = id; }); ships.push({ id, cells, hits: 0 }); break; } } }); return { grid, ships, shots: grid.map(r => r.map(() => 0)) }; };
    return Object.assign({
      sk, hold: true, title: 'Fleet', fsAspect: 0.5, how: 'Tap the water to fire. Sink all 5 enemy ships before they sink yours.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], me: null, en: null, think: 0, turn: 'p', status: '', queue: [], over: false, keep: false, hits: 0,
      geom() { this.cs = Math.floor(Math.min((this.w - 20) / N, (this.h - 270) / N)); this.gx = Math.floor((this.w - this.cs * N) / 2); this.gy = 76; this.ms = Math.max(14, Math.floor(this.cs * 0.5)); this.mx = Math.floor((this.w - this.ms * N) / 2); this.my = this.gy + this.cs * N + 54; },
      layout() { this.geom(); },
      reset() { this.geom(); this.me = place(); this.en = place(); this.think = 0; this.turn = 'p'; this.status = 'Your shot'; this.queue = []; this.over = false; this.floats = []; this.hits = 0; if (!this.keep) this.score = 0; this.keep = false; this.state = 'ready'; },
      enter() { if (this.net) return; this.reset(); },
      mpSetup() { return { boards: [place(), place()] }; },
      mpInit(data) { const N = this.net, v = Math.max(0, N.side); this.me = data.x.boards[v]; this.en = data.x.boards[1 - v]; N.ts = 0; this.turn = N.ts === v ? 'p' : 'c'; this.status = this.turnName(); },
      mpTurnSide() { return this.net ? this.net.ts : 0; },
      mpDo(m, side) {
        const N = this.net, v = Math.max(0, N.side); if (this.over || side !== N.ts || !m) return false;
        const r = m.r | 0, c = m.c | 0; if (r < 0 || c < 0 || r >= N_ || c >= N_) return false;
        this._shooter = side; const res = this.shoot(side === v ? this.en : this.me, r, c, side === v ? 'p' : 'c'); if (!res) return false;
        if (!this.over) { N.ts = 1 - side; this.turn = N.ts === v ? 'p' : 'c'; this.status = this.turnName(); }
        return true;
      },
      shoot(B, r, c, who) {
        if (B.shots[r][c]) return false; const id = B.grid[r][c]; B.shots[r][c] = id >= 0 ? 2 : 1; const px = who === 'p' ? this.gx + c * this.cs + this.cs / 2 : this.mx + c * this.ms + this.ms / 2, py = who === 'p' ? this.gy + r * this.cs : this.my + r * this.ms;
        if (id >= 0) { const sh = B.ships.find(s => s.id === id); sh.hits++; const sunk = sh.hits >= sh.cells.length; sfx(sunk ? 150 : 210, sunk ? 0.4 : 0.15, 0.07, 'sawtooth'); buzz(sunk ? 60 : 20);
          if (who === 'p') { this.score += sunk ? 40 : 10; this.best = Math.max(this.best, this.score); this.floats.push({ t: sunk ? 'SUNK!' : 'HIT', x: px, y: py, age: 0, c: 'good' }); } else this.floats.push({ t: sunk ? 'They sank one' : 'Hit!', x: px, y: py, age: 0, c: 'bad' });
          if (who === 'c') { if (sunk) this.queue = []; else [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { const nr = r + d[0], nc = c + d[1]; if (nr >= 0 && nc >= 0 && nr < N && nc < N && !B.shots[nr][nc]) this.queue.push([nr, nc]); }); }
          if (B.ships.every(s => s.hits >= s.cells.length) && this.net) { this.mpOver(this._shooter, ''); return 'hit'; }
          if (B.ships.every(s => s.hits >= s.cells.length)) { this.over = true; if (who === 'p') { this.score += 100; this.best = Math.max(this.best, this.score); this.keep = true; this.msg = 'You sank the whole fleet!'; this.state = 'dead'; this.dead = 0; JING('win'); } else { this.msg = 'Your fleet is gone.'; this.finish(); this.msg = 'Your fleet is gone.'; } }
          return 'hit';
        }
        sfx(520, 0.08, 0.04, 'sine'); this.floats.push({ t: 'miss', x: px, y: py, age: 0, c: 'bad' }); return 'miss';
      },
      cpuShot() {
        let r, c; while (this.queue.length) { const q = this.queue.pop(); if (!this.me.shots[q[0]][q[1]]) { r = q[0]; c = q[1]; break; } }
        if (r == null) { const opts = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (!this.me.shots[i][j]) opts.push([i, j, (i + j) % 2 === 0 ? 2 : 1]); const pool = opts.filter(o => o[2] === 2); const pk = pick(pool.length ? pool : opts); r = pk[0]; c = pk[1]; }
        const res = this.shoot(this.me, r, c, 'c'); if (!this.over) { this.turn = 'p'; this.status = 'Your shot'; }
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.mp && this.mpTap(cv, e)) return; if (!this.net && this.kick()) return; if (this.state !== 'run' || this.over || this.turn !== 'p') return; const p = ptrPos(cv, e), c = Math.floor((p[0] - this.gx) / this.cs), r = Math.floor((p[1] - this.gy) / this.cs); if (c < 0 || r < 0 || c >= N || r >= N) return;
          if (this.net) { this.mpLocal({ r, c }); return; }
          const res = this.shoot(this.en, r, c, 'p'); if (!res) return; if (!this.over) { this.turn = 'c'; this.status = 'Enemy is aiming...'; this.think = 0.8; }
        });
      },
      tick(dt) { this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; if (this.think > 0 && !this.net) { this.think -= dt; if (this.think <= 0 && !this.over) this.cpuShot(); } },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs, gx = this.gx, gy = this.gy;
        drawBg(c, w, this.h);
        txt(c, 'FLEET', w / 2, 28, 24, sk.fg, 'center'); txt(c, this.net ? 'vs ' + String(this.net.side < 0 ? this.net.names[1] : this.oppName()).slice(0, 12) : 'SCORE ' + this.score, 16, 56, 11, sk.dim, 'left', MONO); txt(c, this.status, w - 14, 56, 11, sk.fg, 'right', MONO);
        box(c, gx - 5, gy - 5, cs * N + 10, cs * N + 10, { fill: sk.panel, r: Math.min(sk.r, 8), hard: Math.min(sk.hard, 3), soft: 0, lw: sk.lw });
        for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) {
          const X = gx + q * cs, Y = gy + r * cs, s = this.en.shots[r][q]; c.fillStyle = (r + q) % 2 ? sk.bg[0] : sk.bg[1]; c.globalAlpha = 0.75; c.fillRect(X + 1, Y + 1, cs - 2, cs - 2); c.globalAlpha = 1;
          const id = this.en.grid[r][q], sh = id >= 0 ? this.en.ships.find(z => z.id === id) : null;
          if (sh && sh.hits >= sh.cells.length) { box(c, X + 2, Y + 2, cs - 4, cs - 4, { fill: sk.dim, r: Math.min(sk.r, 6), hard: 0, soft: 0, lw: 0 }); }
          if (s === 1) dot(c, X + cs / 2, Y + cs / 2, cs * 0.1, sk.fg, { lw: 0 });
          if (s === 2) { dot(c, X + cs / 2, Y + cs / 2, cs * 0.3, sk.bad, { lw: 0 }); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X + cs * 0.33, Y + cs * 0.33); c.lineTo(X + cs * 0.67, Y + cs * 0.67); c.moveTo(X + cs * 0.67, Y + cs * 0.33); c.lineTo(X + cs * 0.33, Y + cs * 0.67); c.stroke(); }
        }
        const NN = this.net, watch = NN && NN.side < 0;
        txt(c, watch ? String(NN.names[1]).toUpperCase() + '\'S WATERS' : NN ? String(this.oppName()).toUpperCase() + '\'S WATERS' : 'ENEMY WATERS', w / 2, gy + cs * N + 20, 11, sk.dim, 'center', MONO); txt(c, watch ? String(NN.names[0]).toUpperCase() + '\'S FLEET' : 'YOUR FLEET', w / 2, this.my - 12, 11, sk.dim, 'center', MONO);
        const ms = this.ms; box(c, this.mx - 4, this.my - 4, ms * N + 8, ms * N + 8, { fill: sk.panel, r: Math.min(sk.r, 6), hard: 0, soft: 0, lw: sk.lw ? 1.5 : 0 });
        for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) {
          const X = this.mx + q * ms, Y = this.my + r * ms, id = this.me.grid[r][q], s = this.me.shots[r][q]; c.fillStyle = (r + q) % 2 ? sk.bg[0] : sk.bg[1]; c.globalAlpha = 0.6; c.fillRect(X, Y, ms, ms); c.globalAlpha = 1;
          if (id >= 0) { c.fillStyle = sk.pal[2]; c.fillRect(X + 1, Y + 1, ms - 2, ms - 2); }
          if (s === 1) dot(c, X + ms / 2, Y + ms / 2, ms * 0.12, sk.fg, { lw: 0 }); if (s === 2) dot(c, X + ms / 2, Y + ms / 2, ms * 0.3, sk.bad, { lw: 0 });
        }
        drawFloats(c, this); flashFx(c, this); if (this.net) this.mpVeil(); else endVeil(this); if (this.mp) this.drawFbtn(c);
      }
    }, MIX, opt && opt.mp ? turnMP('fleet', 'Fleet') : {});
  }

