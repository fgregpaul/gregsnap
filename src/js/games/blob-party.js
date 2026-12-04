  /* --- agar: Blobs --- */
  function makeBlobs(sk) {
    const HALF = 2200, NBOT = 26, NF = 1450;
    const rad = m => 4.1 * Math.sqrt(m);
    const spd = r => 235 * Math.pow(22 / (r + 8), 0.52);
    return Object.assign({
      sk, hold: true, title: 'Blobs', how: 'Steer with your finger. Eat smaller blobs.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], me: null, bots: [], food: [], ptr: null, down: false, kills: 0,
      layout() { },
      mkBot(big) { return { x: rand(-HALF, HALF), y: rand(-HALF, HALF), m: big ? rand(60, 260) : rand(12, 70), vx: 0, vy: 0, tt: 0, dx: 0, dy: 0, col: Math.floor(rand(0, 4)), name: rname(), respawn: 0 }; },
      reset() {
        this.me = { x: 0, y: 0, m: 20, vx: 0, vy: 0 }; this.bots = []; for (let i = 0; i < NBOT; i++) this.bots.push(this.mkBot(i % 4 === 0));
        this.food = []; for (let i = 0; i < NF; i++) this.food.push({ x: rand(-HALF, HALF), y: rand(-HALF, HALF), c: Math.floor(rand(0, 4)) });
        this.floats = []; this.kills = 0; this.score = 20; this.state = 'ready';
      },
      enter() { this.reset(); },
      bind(cv) { pointerAim(this, cv); },
      tick(dt) {
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        const me = this.me, mr = rad(me.m);
        // me
        if (this.ptr) { const dx = this.ptr.x - this.w / 2, dy = this.ptr.y - this.h / 2, d = Math.hypot(dx, dy); if (d > 6) { const s = spd(mr) * Math.min(1, d / 60); me.vx += (dx / d * s - me.vx) * Math.min(1, dt * 8); me.vy += (dy / d * s - me.vy) * Math.min(1, dt * 8); } }
        me.x = clamp(me.x + me.vx * dt, -HALF, HALF); me.y = clamp(me.y + me.vy * dt, -HALF, HALF);
        if (me.m > 60) me.m -= me.m * 0.004 * dt;
        // bots
        const all = [me].concat(this.bots.filter(b => b.respawn <= 0));
        this.bots.forEach((b, bi) => {
          if (b.respawn > 0) { b.respawn -= dt; if (b.respawn <= 0) this.bots[bi] = this.mkBot(false); return; }
          const r = rad(b.m); b.tt -= dt;
          if (b.tt <= 0) {
            b.tt = rand(0.15, 0.35); let tx = 0, ty = 0, set = false, best = 1e12;
            for (const o of all) { if (o === b) continue; const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy); const orr = rad(o.m);
              if (orr > r * 1.12 && d < 320 + orr) { tx = -dx; ty = -dy; set = true; break; }
              if (orr * 1.12 < r && d < 380 && d < best) { best = d; tx = dx; ty = dy; set = true; } }
            if (!set) { best = 1e12; for (let i = 0; i < this.food.length; i += 2) { const f = this.food[i], dx = f.x - b.x, dy = f.y - b.y, d = dx * dx + dy * dy; if (d < best && d < 300 * 300) { best = d; tx = dx; ty = dy; set = true; } } }
            if (!set) { tx = rand(-1, 1); ty = rand(-1, 1); }
            const L = Math.hypot(tx, ty) || 1; b.dx = tx / L; b.dy = ty / L;
          }
          const s = spd(r) * 0.92; b.vx += (b.dx * s - b.vx) * Math.min(1, dt * 5); b.vy += (b.dy * s - b.vy) * Math.min(1, dt * 5);
          b.x = clamp(b.x + b.vx * dt, -HALF, HALF); b.y = clamp(b.y + b.vy * dt, -HALF, HALF);
        });
        // food
        const eatFood = (o, isMe) => { const r = rad(o.m); for (let i = this.food.length - 1; i >= 0; i--) { const f = this.food[i]; if ((f.x - o.x) ** 2 + (f.y - o.y) ** 2 < r * r) { o.m += 1.6; this.food[i] = { x: rand(-HALF, HALF), y: rand(-HALF, HALF), c: Math.floor(rand(0, 4)) }; if (isMe && i % 4 === 0) sfx(500, 0.03, 0.025); } } };
        eatFood(me, true); this.bots.forEach(b => { if (b.respawn <= 0) eatFood(b, false); });
        // cells eat cells
        const pairs = (a, b2) => { const ra = rad(a.m), rb = rad(b2.m), d = Math.hypot(a.x - b2.x, a.y - b2.y); if (ra > rb * 1.12 && d < ra - rb * 0.35) return 1; if (rb > ra * 1.12 && d < rb - ra * 0.35) return -1; return 0; };
        for (const b of this.bots) {
          if (b.respawn > 0) continue; const r = pairs(me, b);
          if (r === 1) { me.m += b.m; b.respawn = 2.5; this.kills++; this.floats.push({ t: '+' + Math.floor(b.m), x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); sfx(620, 0.1, 0.06); }
          else if (r === -1) { this.shake = 0.8; this.flash = 0.5; sfx(140, 0.4, 0.07, 'sawtooth'); buzz(80); this.finish(); return; }
        }
        for (let i = 0; i < this.bots.length; i++) for (let j = i + 1; j < this.bots.length; j++) {
          const a = this.bots[i], b = this.bots[j]; if (a.respawn > 0 || b.respawn > 0) continue; const r = pairs(a, b);
          if (r === 1) { a.m += b.m; b.respawn = 2.5; } else if (r === -1) { b.m += a.m; a.respawn = 2.5; }
        }
        this.score = Math.floor(me.m); this.best = Math.max(this.best, this.score);
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, me = this.me, r = rad(me.m), z = Math.max(0.3, 1.15 * Math.pow(30 / (r + 12), 0.5));
        drawBg(c, w, h);
        const cell = (o, col, name, isMe) => {
          const rr_ = rad(o.m); dot(c, o.x, o.y, rr_, col, { lw: sk.lw ? Math.min(3, sk.lw) / z : 0 });
          if (!sk.lw) { c.beginPath(); c.arc(o.x, o.y, rr_, 0, TAU); c.lineWidth = 3 / z; c.strokeStyle = 'rgba(0,0,0,.18)'; c.stroke(); }
          if (rr_ * z > 14) txt(c, name, o.x, o.y, clamp(rr_ * 1.5 / Math.max(3, name.length), 9, 24), onC(col), 'center');
        };
        worldFrame(c, this, me.x, me.y, z, () => {
          worldGrid(c, this, me.x, me.y, z, 50, sk.dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)');
          c.strokeStyle = sk.bad; c.lineWidth = 6; c.strokeRect(-HALF - 3, -HALF - 3, HALF * 2 + 6, HALF * 2 + 6);
          this.food.forEach(f => { if (Math.abs(f.x - me.x) > this.W / z / 2 + 10 || Math.abs(f.y - me.y) > this.H / z / 2 + 10) return; dot(c, f.x, f.y, 5, sk.pal[f.c % 4], { lw: 0 }); });
          const list = this.bots.filter(b => b.respawn <= 0).map(b => ({ o: b, col: sk.pal[b.col % 4], name: b.name })); list.push({ o: me, col: sk.pal[0], name: 'you' });
          list.sort((a, b) => a.o.m - b.o.m).forEach(it => cell(it.o, it.col, it.name, it.o === me));
        });
        drawFloats(c, this);
        hud(c, this, 'MASS', 0, 0); txt(c, 'EATEN ' + this.kills, w - 14, 24, 12, sk.fg, 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

