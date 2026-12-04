  /* ===== Pixel Clues: picture logic puzzles (nonograms) ===== */
  function makeNono(sk) {
    const KEY = 'pixelclues', N = 8;
    const PZ = [
      ['Heart', '#ff4d6d', '.##..##.|########|########|########|.######.|..####..|...##...|........'],
      ['Mushroom', '#e5383b', '..####..|.##..##.|########|#..##..#|########|..#..#..|..#..#..|..####..'],
      ['Cat', '#f4a259', '#......#|##....##|########|#.####.#|########|##.##.##|.######.|..####..'],
      ['House', '#c9733a', '...##...|..####..|.######.|########|.#....#.|.#.##.#.|.#.##.#.|.######.'],
      ['Pine', '#2d9a5c', '...##...|..####..|.######.|..####..|.######.|########|...##...|...##...'],
      ['Fish', '#3a86ff', '........|..###...|.#####.#|###.####|.#######|..####.#|...##...|........'],
      ['Ghost', '#9d8df1', '..####..|.######.|##.##.##|########|########|########|#.##.##.|........'],
      ['Rocket', '#ff7b00', '...##...|..####..|..#..#..|..####..|..####..|.######.|##.##.##|#..##..#'],
      ['Smile', '#ffbe0b', '..####..|.#....#.|#.#..#.#|#......#|#.#..#.#|#..##..#|.#....#.|..####..'],
      ['Umbrella', '#8338ec', '...##...|.######.|########|#.#..#.#|...#....|...#....|...#.#..|....#...'],
      ['Note', '#06d6a0', '...#####|...#...#|...#...#|...#...#|.###.###|####.###|.##...#.|........'],
      ['Key', '#d4a017', '.###....|#...#...|#...####|#...#.#.|.###..#.|........|........|........'],
      ['Anchor', '#1d3557', '...##...|..#..#..|...##...|.######.|...##...|#..##..#|##.##.##|.######.'],
      ['Cup', '#bc6c25', '.#.#.#..|..#.#...|######..|######.#|######.#|######..|.####...|########'],
    ].map(([n, c, s]) => ({ n, c, g: s.split('|').map(r => r.split('').map(ch => ch === '#' ? 1 : 0)) }));
    const runs = a => { const r = []; let k = 0; a.forEach(v => { if (v) k++; else if (k) { r.push(k); k = 0; } }); if (k) r.push(k); return r.length ? r : [0]; };
    const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    return Object.assign({
      sk, hold: true, title: 'Pixel Clues', how: 'Numbers say how many filled squares are in a row, in order. Fill the grid to reveal the picture. Use X to mark squares you know are empty.', fsAspect: 0.7,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      lvl: QG.load(KEY, 0), P: null, cells: [], mode: 1, paint: null, won: 0, rc: [], cc: [], btns: {},
      geom() {
        const w = this.w, h = this.h, cw = 62, ch = 62; this.cs = Math.floor(Math.min((w - 16 - cw) / N, (h - 210 - ch) / N)); this.cw = Math.max(cw, this.cs * 2); this.ch = Math.max(ch, this.cs * 2);
        const tot = this.cw + this.cs * N; this.gx = Math.floor((w - tot) / 2) + this.cw; this.gy = 76 + this.ch;
        const by = this.gy + this.cs * N + 18, bw = 80; this.btns = { fill: { x: w / 2 - bw * 1.5 - 10, y: by, w: bw, h: 40 }, x: { x: w / 2 - bw / 2, y: by, w: bw, h: 40 }, clr: { x: w / 2 + bw / 2 + 10, y: by, w: bw, h: 40 } };
      },
      layout() { this.geom(); },
      reset() { this.P = PZ[this.lvl % PZ.length]; this.cells = new Array(N * N).fill(0); this.rc = this.P.g.map(runs); this.cc = [...Array(N).keys()].map(x => runs(this.P.g.map(r => r[x]))); this.won = 0; this.mode = 1; this.geom(); if (this.state !== 'run') this.state = 'ready'; },
      enter() { if (!this.P) this.reset(); },
      rowOK(y) { return same(runs(this.cells.slice(y * N, y * N + N).map(v => v === 1 ? 1 : 0)), this.rc[y]); },
      colOK(x) { return same(runs([...Array(N).keys()].map(y => this.cells[y * N + x] === 1 ? 1 : 0)), this.cc[x]); },
      check() { for (let i = 0; i < N; i++) if (!this.rowOK(i) || !this.colOK(i)) return; this.won = 0.01; this.score = this.lvl + 1; this.cells = this.cells.map(v => v === 2 ? 0 : v); JING('win'); },
      cellAt(p) { const x = Math.floor((p[0] - this.gx) / this.cs), y = Math.floor((p[1] - this.gy) / this.cs); return x >= 0 && y >= 0 && x < N && y < N ? y * N + x : -1; },
      apply(i) { if (i < 0 || this.cells[i] === this.paint) return; if (this.paint === 0 || this.cells[i] === 0 || this.paint !== 0) { if (this.paint !== 0 && this.cells[i] !== 0 && this.cells[i] !== this.paint) return; this.cells[i] = this.paint; sfx(this.paint === 1 ? 520 : this.paint === 2 ? 300 : 220, 0.025, 0.03, 'sine'); } },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; const p = ptrPos(cv, e);
          if (this.won) { if (this.won > 0.6) { this.lvl++; QG.save(KEY, this.lvl); this.reset(); this.state = 'run'; } return; }
          if (QG.hit(this.btns.fill, p)) { this.mode = 1; return; } if (QG.hit(this.btns.x, p)) { this.mode = 2; return; } if (QG.hit(this.btns.clr, p)) { this.cells.fill(0); return; }
          const i = this.cellAt(p); if (i < 0) return; this.paint = this.cells[i] === this.mode ? 0 : this.mode; this.apply(i); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
        });
        cv.addEventListener('pointermove', e => { if (this.paint == null) return; this.apply(this.cellAt(ptrPos(cv, e))); });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { if (this.paint != null) { this.paint = null; this.check(); } }));
      },
      tick(dt) { this.decay(dt); if (this.won) this.won += dt; },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, cs = this.cs, gx = this.gx, gy = this.gy, P = this.P; if (!P) return;
        const ink = '#2b2d42', F = s => QG.F(s, '"Silkscreen","VT323",monospace');
        QG.T(c, this.won ? P.n.toUpperCase() + '!' : 'PUZZLE ' + (this.lvl + 1), w / 2, 34, F(20), ink);
        QG.T(c, (this.lvl % PZ.length + 1) + ' / ' + PZ.length + (this.lvl >= PZ.length ? '  (round ' + (Math.floor(this.lvl / PZ.length) + 1) + ')' : ''), w / 2, 56, QG.F(11, '"DM Mono",monospace'), '#8d99ae');
        for (let y = 0; y < N; y++) { const ok = this.rowOK(y), r = this.rc[y]; if (y % 2 === 0) { c.fillStyle = 'rgba(43,45,66,.05)'; c.fillRect(gx - this.cw, gy + y * cs, this.cw + cs * N, cs); } r.forEach((v, k) => QG.T(c, String(v), gx - 8 - (r.length - 1 - k) * Math.min(14, this.cw / 4.2), gy + y * cs + cs / 2 + 1, F(Math.min(14, cs * 0.5)), ok ? '#b8bfcc' : ink, 'right')); }
        for (let x = 0; x < N; x++) { const ok = this.colOK(x), r = this.cc[x]; if (x % 2 === 0) { c.fillStyle = 'rgba(43,45,66,.05)'; c.fillRect(gx + x * cs, gy - this.ch, cs, this.ch + cs * N); } r.forEach((v, k) => QG.T(c, String(v), gx + x * cs + cs / 2, gy - 8 - (r.length - 1 - k) * Math.min(15, this.ch / 4.2), F(Math.min(14, cs * 0.5)), ok ? '#b8bfcc' : ink)); }
        c.fillStyle = '#ffffff'; c.fillRect(gx, gy, cs * N, cs * N);
        for (let i = 0; i < N * N; i++) { const x = gx + (i % N) * cs, y = gy + ((i / N) | 0) * cs, v = this.cells[i];
          if (v === 1) { c.fillStyle = this.won ? P.c : ink; c.fillRect(x + 1, y + 1, cs - 2, cs - 2); if (this.won) { c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 1, y + 1, cs - 2, 3); } }
          else if (v === 2) { c.strokeStyle = '#ef476f'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + cs * 0.3, y + cs * 0.3); c.lineTo(x + cs * 0.7, y + cs * 0.7); c.moveTo(x + cs * 0.7, y + cs * 0.3); c.lineTo(x + cs * 0.3, y + cs * 0.7); c.stroke(); } }
        c.strokeStyle = '#d4d8e0'; c.lineWidth = 1; for (let k = 0; k <= N; k++) { c.beginPath(); c.moveTo(gx + k * cs + .5, gy); c.lineTo(gx + k * cs + .5, gy + cs * N); c.moveTo(gx, gy + k * cs + .5); c.lineTo(gx + cs * N, gy + k * cs + .5); c.stroke(); }
        c.strokeStyle = ink; c.lineWidth = 2; c.strokeRect(gx, gy, cs * N, cs * N); c.beginPath(); c.moveTo(gx + cs * 4, gy); c.lineTo(gx + cs * 4, gy + cs * N); c.moveTo(gx, gy + cs * 4); c.lineTo(gx + cs * N, gy + cs * 4); c.stroke();
        if (!this.won) { const B = this.btns; QG.btn(c, B.fill, '■ FILL', { fill: this.mode === 1 ? ink : '#edf0f4', fg: this.mode === 1 ? '#fff' : ink, font: F(12), r: 8 }); QG.btn(c, B.x, '✕ MARK', { fill: this.mode === 2 ? '#ef476f' : '#edf0f4', fg: this.mode === 2 ? '#fff' : ink, font: F(12), r: 8 }); QG.btn(c, B.clr, 'CLEAR', { fill: '#edf0f4', fg: ink, font: F(12), r: 8 }); }
        else QG.T(c, 'tap for the next picture', w / 2, this.btns.x.y + 20, QG.F(13, '"DM Mono",monospace'), '#8d99ae');
        endVeil(this);
      }
    }, MIX);
  }
  skin('pixelclues', { bg: ['#f8f9fb', '#eceff4'], pat: 'grid', patc: 'rgba(43,45,66,.04)', fg: '#2b2d42', dim: '#8d99ae', panel: '#ffffff', pfg: '#2b2d42', line: '#2b2d42', lw: 2, hard: 3, sh: '#2b2d42', r: 4, pal: ['#ef476f', '#2b2d42', '#06d6a0', '#ffd166'], good: '#06d6a0', bad: '#ef476f', font: '"Silkscreen","VT323",monospace', fw: 400, fs: 0.9, mono: '"DM Mono",monospace', mw: 500, ms: 0.95, veil: 'rgba(248,249,251,.75)', vfg: '#2b2d42', slide: '#eceff4', sbgc: '#eceff4', sfg: '#2b2d42', sdim: '#5c677d', stag: '#ef476f', tsize: 22, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeNono(SKINS.pixelclues), 'Pixel Clues', SKINS.pixelclues, 'Picture logic puzzles. The numbers tell you how many squares are filled in each row and column. Work it out and a little pixel picture appears.', '#nonogram #logicpuzzle #pixelart', 7.9e9, 1.4e9, 0.8e9, 'nono'));

