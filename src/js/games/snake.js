  /* ===== stage 2: six new game types, each shipped in its own skin ===== */
  const sfx = (f, d, v, t) => { try { SFX(f, d, v, t); } catch (_) {} };
  const buzz = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) {} };

  /* --- snake: Burn Rate --- */
  function makeSnake(sk, goods) {
    const CELL = 22;
    return Object.assign({
      sk, hold: true, title: 'Snake', how: 'Swipe to steer.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], body: [], q: [], dir: { x: 1, y: 0 }, step: 0, food: { x: 0, y: 0 }, label: '$', down: false,
      geom() {
        this.cols = Math.max(8, Math.floor((this.w - 16) / CELL)); this.rows = Math.max(8, Math.floor((this.h - 60) / CELL));
        this.ox = Math.floor((this.w - this.cols * CELL) / 2); this.oy = 44 + Math.floor((this.h - 52 - this.rows * CELL) / 2);
      },
      layout() { this.geom(); },
      reset() {
        this.geom(); const cx = Math.floor(this.cols / 2), cy = Math.floor(this.rows / 2);
        this.body = [{ x: cx, y: cy }, { x: cx - 1, y: cy }, { x: cx - 2, y: cy }]; this.dir = { x: 1, y: 0 }; this.q = []; this.step = 0.3;
        this.score = 0; this.floats = []; this.state = 'ready'; this.place();
      },
      enter() { this.reset(); },
      place() {
        let p; do { p = { x: Math.floor(rand(0, this.cols)), y: Math.floor(rand(0, this.rows)) }; } while (this.body.some(b => b.x === p.x && b.y === p.y));
        this.food = p; this.label = pick(goods);
      },
      turn(dx, dy) {
        const last = this.q.length ? this.q[this.q.length - 1] : this.dir;
        if ((dx === -last.x && dy === -last.y) || (dx === last.x && dy === last.y)) return;
        if (this.q.length < 2) this.q.push({ x: dx, y: dy });
      },
      swipe() { this.kick(); },
      key(e) {
        const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }[e.code];
        if (!m || this.state !== 'run') return false;
        this.turn(m[0], m[1]); return true;
      },
      bind(cv) {
        let sx = 0, sy = 0;
        cv.addEventListener('pointerdown', e => { this.kick(); this.down = true; sx = e.clientX; sy = e.clientY; });
        cv.addEventListener('pointermove', e => {
          if (!this.down || this.state !== 'run') return;
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (Math.hypot(dx, dy) > 20) { if (Math.abs(dx) > Math.abs(dy)) this.turn(Math.sign(dx), 0); else this.turn(0, Math.sign(dy)); sx = e.clientX; sy = e.clientY; }
        });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { this.down = false; }));
      },
      tick(dt) {
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        this.step -= dt; if (this.step > 0) return;
        this.step = Math.max(0.062, 0.15 - this.score * 0.0035);
        if (this.q.length) this.dir = this.q.shift();
        const h = this.body[0], n = { x: h.x + this.dir.x, y: h.y + this.dir.y };
        const eat = n.x === this.food.x && n.y === this.food.y;
        const hit = n.x < 0 || n.y < 0 || n.x >= this.cols || n.y >= this.rows || this.body.some((b, i) => b.x === n.x && b.y === n.y && (eat || i < this.body.length - 1));
        if (hit) { this.shake = 0.8; this.flash = 0.5; sfx(140, 0.35, 0.07, 'sawtooth'); buzz(70); this.finish(); return; }
        this.body.unshift(n);
        if (eat) { this.score++; this.floats.push({ t: '+1', x: this.ox + n.x * CELL + CELL / 2, y: this.oy + n.y * CELL, age: 0, c: 'good' }); sfx(520 + Math.min(this.score, 14) * 28, 0.09); this.place(); }
        else this.body.pop();
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, ox = this.ox, oy = this.oy;
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 7, rand(-1, 1) * this.shake * 7);
        c.globalAlpha = 0.16; c.fillStyle = sk.dim;
        for (let y = 0; y < this.rows; y++) for (let x = y % 2; x < this.cols; x += 2) c.fillRect(ox + x * CELL, oy + y * CELL, CELL, CELL);
        c.globalAlpha = 1; c.strokeStyle = sk.line === 'rgba(10,37,64,.14)' ? sk.dim : sk.line; c.lineWidth = 2; c.strokeRect(ox - 1, oy - 1, this.cols * CELL + 2, this.rows * CELL + 2);
        const f = this.food, pulse = 1 + Math.sin(performance.now() / 150) * 0.08;
        dot(c, ox + f.x * CELL + CELL / 2, oy + f.y * CELL + CELL / 2, CELL * 0.47 * pulse, sk.pal[1]);
        txt(c, this.label.charAt(0), ox + f.x * CELL + CELL / 2, oy + f.y * CELL + CELL / 2, 11 / sk.ms, onC(sk.pal[1]), 'center', MONO);
        this.body.forEach((b, i) => {
          const x = ox + b.x * CELL, y = oy + b.y * CELL;
          rr(c, x + 1, y + 1, CELL - 2, CELL - 2, sk.sq ? 0 : (i === 0 ? 8 : 6)); c.fillStyle = i === 0 ? sk.pal[2] : sk.pal[0]; c.fill();
          if (sk.lw) { c.lineWidth = Math.min(sk.lw, 2); c.strokeStyle = sk.line; c.stroke(); }
          if (i === 0) { c.fillStyle = sk.dark ? '#000' : '#fff'; const ex = this.dir.x, ey = this.dir.y; const px = x + CELL / 2 + (ey ? 4 : ex * 2), py = y + CELL / 2 + (ex ? 4 : ey * 2); c.fillRect(px - 5 + (ey ? 0 : 0), py - 5, 3, 3); c.fillRect(px + 2, py - (ex ? 5 : 5), 3, 3); }
        });
        drawFloats(c, this);
        c.restore();
        hud(c, this, 'SCORE', 0, 0); txt(c, 'BEST ' + this.best, w - 14, 24, 11, sk.dim, 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

