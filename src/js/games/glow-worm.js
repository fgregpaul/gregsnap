  /* --- slither: Worm --- */
  function makeWorm(sk) {
    const WR = 2100, SP = 8, SPEED = 150, NB = 18, NFOOD = 1800;
    const mkSnake = (x, y, ang, len, ai, col) => {
      const segs = []; for (let i = 0; i < len; i++) segs.push({ x: x - Math.cos(ang) * SP * i, y: y - Math.sin(ang) * SP * i });
      return { segs, ang, ai, col, grow: 0, tt: 0, want: ang, name: ai ? rname() : 'you', dead: 0 };
    };
    return Object.assign({
      sk, hold: true, title: 'Worm', how: 'Steer with your finger. Eat dots. Do not hit other worms.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], p: null, bots: [], food: [], ptr: null, down: false, keys: {}, t: 0, kills: 0,
      layout() { },
      rr() { const a = rand(0, TAU), d = Math.sqrt(Math.random()) * (WR - 80); return [Math.cos(a) * d, Math.sin(a) * d]; },
      mkFood() { const q = this.rr(); return { x: q[0], y: q[1], v: 1, c: Math.floor(rand(0, 4)) }; },
      mkBot() { const q = this.rr(); return mkSnake(q[0], q[1], rand(0, TAU), Math.floor(rand(10, 40)), true, Math.floor(rand(0, 4))); },
      reset() {
        this.p = mkSnake(0, 0, -Math.PI / 2, 14, false, 0); this.bots = []; for (let i = 0; i < NB; i++) this.bots.push(this.mkBot());
        this.food = []; for (let i = 0; i < NFOOD; i++) this.food.push(this.mkFood()); this.floats = []; this.t = 0; this.kills = 0; this.score = 14; this.keys = {}; this.state = 'ready';
      },
      enter() { this.reset(); },
      key(e) { const m = { ArrowLeft: 'l', ArrowRight: 'r', KeyA: 'l', KeyD: 'r' }[e.code]; if (!m || this.state !== 'run') return false; this.keys[m] = e.type === 'keydown'; return true; },
      bind(cv) {
        pointerAim(this, cv);
        window.addEventListener('keyup', e => { const m = { ArrowLeft: 'l', ArrowRight: 'r', KeyA: 'l', KeyD: 'r' }[e.code]; if (m) this.keys[m] = false; });
      },
      radius(s) { return 7 + Math.min(9, s.segs.length / 28); },
      move(s, dt, sp) {
        const h = s.segs[0]; h.x += Math.cos(s.ang) * sp * dt; h.y += Math.sin(s.ang) * sp * dt;
        for (let i = 1; i < s.segs.length; i++) {
          const a = s.segs[i - 1], b = s.segs[i], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
          if (d > SP) { b.x += dx / d * (d - SP); b.y += dy / d * (d - SP); }
        }
        if (s.grow >= 1) { const t = s.segs[s.segs.length - 1]; s.segs.push({ x: t.x, y: t.y }); s.grow -= 1; }
      },
      kill(s, byPlayer) {
        for (let i = 0; i < s.segs.length; i += 2) { const q = s.segs[i]; this.food.push({ x: q.x + rand(-6, 6), y: q.y + rand(-6, 6), v: 2, c: s.col }); }
        if (byPlayer) { this.kills++; this.floats.push({ t: 'KO ' + s.name, x: this.w / 2, y: this.h * 0.35, age: 0, c: 'good' }); sfx(700, 0.15, 0.06); }
      },
      tick(dt) {
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        this.t += dt; const p = this.p;
        // steer
        let want = p.ang;
        if (this.ptr) { const dx = this.ptr.x - this.w / 2, dy = this.ptr.y - this.h / 2; if (Math.hypot(dx, dy) > 12) want = Math.atan2(dy, dx); }
        if (this.keys.l) want = p.ang - 2; if (this.keys.r) want = p.ang + 2;
        let d = want - p.ang; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; p.ang += clamp(d, -5.6 * dt, 5.6 * dt);
        this.move(p, dt, SPEED);
        // bots
        this.bots.forEach((b, bi) => {
          if (b.dead > 0) { b.dead -= dt; if (b.dead <= 0) this.bots[bi] = this.mkBot(); return; }
          b.tt -= dt; const h = b.segs[0];
          if (b.tt <= 0) {
            b.tt = rand(0.3, 0.9); let best = null, bd = 260 * 260;
            for (let i = 0; i < this.food.length; i += 3) { const f = this.food[i], dd = (f.x - h.x) ** 2 + (f.y - h.y) ** 2; if (dd < bd) { bd = dd; best = f; } }
            b.want = best ? Math.atan2(best.y - h.y, best.x - h.x) : b.ang + rand(-1.2, 1.2);
          }
          if (Math.hypot(h.x, h.y) > WR - 140) b.want = Math.atan2(-h.y, -h.x);
          let dd = b.want - b.ang; while (dd > Math.PI) dd -= TAU; while (dd < -Math.PI) dd += TAU; b.ang += clamp(dd, -3.4 * dt, 3.4 * dt);
          this.move(b, dt, SPEED * 0.95);
        });
        // food
        const eat = (s, isP) => {
          const h = s.segs[0], r = this.radius(s) + 15;
          for (let i = this.food.length - 1; i >= 0; i--) {
            const f = this.food[i];
            if ((f.x - h.x) ** 2 + (f.y - h.y) ** 2 < r * r) { s.grow += f.v * 0.5; this.food.splice(i, 1); if (isP) { sfx(500 + (i % 5) * 40, 0.04, 0.03); } if (this.food.length < NFOOD) this.food.push(this.mkFood()); }
          }
        };
        eat(p, true); this.bots.forEach(b => { if (b.dead <= 0) eat(b, false); });
        this.score = p.segs.length; this.best = Math.max(this.best, this.score);
        // collisions
        const ph = p.segs[0], pr = this.radius(p);
        if (Math.hypot(ph.x, ph.y) > WR) { this.die(); return; }
        for (const b of this.bots) {
          if (b.dead > 0) continue; const br = this.radius(b);
          for (let i = 2; i < b.segs.length; i += 1) { const q = b.segs[i]; if ((q.x - ph.x) ** 2 + (q.y - ph.y) ** 2 < (pr + br - 2) ** 2) { this.die(); return; } }
        }
        this.bots.forEach(b => {
          if (b.dead > 0) return; const h = b.segs[0], br = this.radius(b);
          if (Math.hypot(h.x, h.y) > WR) { this.kill(b, false); b.dead = 3; return; }
          for (let i = 2; i < p.segs.length; i++) { const q = p.segs[i]; if ((q.x - h.x) ** 2 + (q.y - h.y) ** 2 < (pr + br - 2) ** 2) { this.kill(b, true); b.dead = 3; return; } }
          for (const o of this.bots) { if (o === b || o.dead > 0) continue; for (let i = 2; i < o.segs.length; i++) { const q = o.segs[i]; if ((q.x - h.x) ** 2 + (q.y - h.y) ** 2 < (br + this.radius(o) - 2) ** 2) { this.kill(b, false); b.dead = 3; return; } } }
        });
      },
      die() { this.shake = 0.8; this.flash = 0.5; sfx(140, 0.4, 0.07, 'sawtooth'); buzz(80); this.kill(this.p, false); this.finish(); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, p = this.p, hd = p.segs[0], z = clamp(1.05 - p.segs.length / 520, 0.55, 1.05);
        drawBg(c, w, h);
        const body = (s, isP) => {
          const r = this.radius(s), col = [sk.pal[s.col % 4], sk.pal[(s.col + 1) % 4]];
          for (let i = s.segs.length - 1; i >= 0; i--) { const q = s.segs[i]; dot(c, q.x, q.y, r, col[Math.floor(i / 3) % 2], { lw: sk.lw ? Math.min(2, sk.lw) : 0 }); }
          const q = s.segs[0], ex = Math.cos(s.ang), ey = Math.sin(s.ang);
          [-1, 1].forEach(sd => { const px = q.x + ex * r * 0.4 - ey * sd * r * 0.5, py = q.y + ey * r * 0.4 + ex * sd * r * 0.5; dot(c, px, py, r * 0.32, '#ffffff', { lw: 0 }); dot(c, px + ex * r * 0.1, py + ey * r * 0.1, r * 0.15, '#111111', { lw: 0 }); });
          if (!isP && s.name) txt(c, s.name, q.x, q.y - r - 9, 11 / z, sk.fg, 'center', MONO);
        };
        worldFrame(c, this, hd.x, hd.y, z, () => {
          worldGrid(c, this, hd.x, hd.y, z, 60, sk.dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)');
          c.beginPath(); c.rect(-WR - 3000, -WR - 3000, WR * 2 + 6000, WR * 2 + 6000); c.arc(0, 0, WR, 0, TAU, true); c.fillStyle = 'rgba(0,0,0,.38)'; c.fill('evenodd');
          c.beginPath(); c.arc(0, 0, WR, 0, TAU); c.lineWidth = 6; c.strokeStyle = sk.bad; c.stroke();
          this.food.forEach(f => { const x = f.x - hd.x, y = f.y - hd.y; if (Math.abs(x) > this.W / z / 2 + 20 || Math.abs(y) > this.H / z / 2 + 20) return; dot(c, f.x, f.y, f.v > 1 ? 6 : 4.5, sk.pal[f.c % 4], { lw: 0 }); });
          this.bots.forEach(b => { if (b.dead <= 0) body(b, false); });
          body(p, true);
        });
        drawFloats(c, this);
        hud(c, this, 'LENGTH', 0, 0); txt(c, 'KOs ' + this.kills, w - 14, 24, 12, sk.fg, 'right', MONO);
        // mini radar
        const rx = w - 38, ry = h - 38, rR = 26; c.globalAlpha = 0.5; dot(c, rx, ry, rR, sk.panel, { lw: 1 }); c.globalAlpha = 1;
        this.bots.forEach(b => { if (b.dead > 0) return; const q = b.segs[0]; dot(c, rx + q.x / WR * rR, ry + q.y / WR * rR, 1.8, sk.bad, { lw: 0 }); });
        dot(c, rx + hd.x / WR * rR, ry + hd.y / WR * rR, 2.6, sk.pal[0], { lw: 0 });
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

