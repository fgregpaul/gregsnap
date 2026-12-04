  /* --- Road Rush --- */
  function makeRoad(sk) {
    const LN = 4;
    return Object.assign({
      sk, hold: true, title: 'Road Rush', how: 'Drag left and right to weave through traffic. Grab the coins.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], px: 0, tx: 0, v: 300, dist: 0, cars: [], coins: [], t: 0, sp: 0, scroll: 0, down: false, gotCoins: 0, deco: [], near: 0,
      geom() { this.rw = Math.min(this.w - 40, 300); this.rx = (this.w - this.rw) / 2; this.lw = this.rw / LN; this.cw = this.lw * 0.56; this.ch = this.cw * 1.8; this.py = this.h - 110; },
      layout() { this.geom(); },
      lane(i) { return this.rx + this.lw * (i + 0.5); },
      reset() { this.geom(); this.px = this.tx = this.w / 2; this.v = 300; this.dist = 0; this.cars = []; this.coins = []; this.t = 0; this.sp = 0.6; this.score = 0; this.gotCoins = 0; this.floats = []; this.deco = []; for (let i = 0; i < 14; i++) this.deco.push({ x: Math.random() < 0.5 ? rand(0, this.rx - 12) : rand(this.rx + this.rw + 12, this.w), y: rand(0, this.h), r: rand(5, 12) }); this.state = 'ready'; },
      enter() { this.reset(); },
      key(e) { const m = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code]; if (!m || this.state !== 'run') return false; if (e.type === 'keydown') this.tx = clamp(this.tx + m * this.lw * 0.7, this.rx + this.cw / 2, this.rx + this.rw - this.cw / 2); return true; },
      bind(cv) {
        const mv = e => { const p = ptrPos(cv, e); this.tx = clamp(p[0], this.rx + this.cw / 2 + 2, this.rx + this.rw - this.cw / 2 - 2); };
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.down = true; mv(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (this.down || e.pointerType === 'mouse') mv(e); });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { this.down = false; }));
      },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        this.t += dt; this.v = Math.min(780, 300 + this.t * 9); this.px += (this.tx - this.px) * Math.min(1, dt * 12); this.dist += this.v * dt; this.scroll = (this.scroll + this.v * dt) % 80;
        this.score = Math.floor(this.dist / 40) + this.gotCoins * 10; this.best = Math.max(this.best, this.score);
        this.sp -= dt; if (this.sp <= 0) {
          this.sp = Math.max(0.28, 0.85 - this.t * 0.008) * rand(0.8, 1.2); const l = Math.floor(rand(0, LN)); const free = this.cars.every(c => !(c.l === l && c.y < 140));
          if (free) this.cars.push({ l, y: -this.ch, sp: rand(120, 230), col: Math.floor(rand(1, 4)), pass: false, truck: Math.random() < 0.18 });
          if (Math.random() < 0.35) this.coins.push({ x: this.lane(Math.floor(rand(0, LN))), y: -60 });
        }
        this.cars.forEach(c => { c.y += (this.v - c.sp) * dt; }); this.cars = this.cars.filter(c => c.y < this.h + 120);
        this.coins.forEach(c => { c.y += this.v * dt; }); this.coins = this.coins.filter(c => c.y < this.h + 40);
        this.deco.forEach(d => { d.y += this.v * dt; if (d.y > this.h + 20) { d.y = -20; d.x = Math.random() < 0.5 ? rand(0, this.rx - 12) : rand(this.rx + this.rw + 12, this.w); } });
        for (const c of this.cars) {
          const cx = this.lane(c.l), cw = this.cw, ch = c.truck ? this.ch * 1.5 : this.ch;
          if (Math.abs(cx - this.px) < cw * 0.9 && Math.abs(c.y - this.py) < (ch + this.ch) * 0.48) { this.shake = 1; this.flash = 0.6; sfx(100, 0.5, 0.09, 'sawtooth'); buzz(120); this.finish(); return; }
          if (!c.pass && c.y > this.py + this.ch) { c.pass = true; if (Math.abs(cx - this.px) < cw * 1.5) { this.score += 5; this.gotCoins += 0.5; this.floats.push({ t: 'CLOSE! +5', x: this.px, y: this.py - 50, age: 0, c: 'good' }); sfx(900, 0.05, 0.03); } }
        }
        for (let i = this.coins.length - 1; i >= 0; i--) { const c = this.coins[i]; if (Math.abs(c.x - this.px) < this.cw * 0.8 && Math.abs(c.y - this.py) < this.ch * 0.7) { this.coins.splice(i, 1); this.gotCoins++; sfx(1000, 0.06, 0.05); } }
      },
      carShape(c, x, y, w, h, f, hero) {
        const sk = SK; box(c, x - w / 2, y - h / 2, w, h, { fill: f, r: Math.min(sk.r, w * 0.3), hard: 0, soft: 0, lw: sk.lw ? Math.min(2, sk.lw) : 0 });
        c.fillStyle = 'rgba(20,30,40,.75)'; c.fillRect(x - w * 0.34, y - h * (hero ? 0.2 : -0.02), w * 0.68, h * 0.2); c.fillRect(x - w * 0.34, y + h * 0.18, w * 0.68, h * 0.12);
        c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(x - w * 0.4, y - h * 0.5 + 2, w * 0.2, 3); c.fillRect(x + w * 0.2, y - h * 0.5 + 2, w * 0.2, 3);
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK;
        drawBg(c, w, h);
        this.deco.forEach(d => { dot(c, d.x, d.y, d.r, sk.good, { lw: 0 }); c.globalAlpha = 0.3; dot(c, d.x + 2, d.y + 3, d.r * 0.6, '#000000', { lw: 0 }); c.globalAlpha = 1; });
        c.fillStyle = sk.dim; c.fillRect(this.rx, 0, this.rw, h); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(this.rx, 0, this.rw, h);
        c.fillStyle = sk.fg; c.fillRect(this.rx - 4, 0, 4, h); c.fillRect(this.rx + this.rw, 0, 4, h);
        c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 1; i < LN; i++) for (let y = -80 + this.scroll; y < h; y += 80) c.fillRect(this.rx + i * this.lw - 2, y, 4, 40);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        this.coins.forEach(k => { dot(c, k.x, k.y, 10, sk.pal[3], { lw: sk.lw ? 1.5 : 0 }); txt(c, '$', k.x, k.y + 1, 12, onC(sk.pal[3]), 'center'); });
        this.cars.forEach(k => { const hh = k.truck ? this.ch * 1.5 : this.ch; this.carShape(c, this.lane(k.l), k.y, this.cw, hh, k.truck ? sk.pal[2] : sk.pal[k.col], false); });
        this.carShape(c, this.px, this.py, this.cw, this.ch, sk.pal[0], true);
        if (this.state === 'run') { c.fillStyle = sk.pal[3]; const f = (this.v - 300) / 480; c.beginPath(); c.moveTo(this.px - 5, this.py + this.ch / 2); c.lineTo(this.px, this.py + this.ch / 2 + 6 + f * 14 + Math.random() * 6); c.lineTo(this.px + 5, this.py + this.ch / 2); c.fill(); }
        c.restore();
        txt(c, Math.floor(this.score) + ' m', 14, 24, 18, sk.fg, 'left'); txt(c, Math.round(this.v / 5) + ' km/h', 14, 46, 11, sk.dim, 'left', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

