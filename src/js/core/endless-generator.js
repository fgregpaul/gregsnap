  /* ===== endless generator: same four game engines, but every game is dressed by a different "author" ===== */
  const PACKS = [
    { adj: ['Cosmic', 'Orbit', 'Nova', 'Galaxy', 'Astro'], goods: ['STAR', 'MOON', 'ORB'], bads: ['ROCK', 'JUNK', 'VOID'], tags: ['#space #stars', '#astronomy #cosmic'] },
    { adj: ['Hungry', 'Crispy', 'Sizzle', 'Snack', 'Toasty'], goods: ['EGG', 'TACO', 'PIE', 'BUN'], bads: ['ONION', 'BURNT', 'SALT'], tags: ['#foodie #hungry', '#cooking #snacks'] },
    { adj: ['Deep', 'Reef', 'Tidal', 'Splash', 'Coral'], goods: ['FISH', 'PEARL', 'SHELL'], bads: ['JELLY', 'TRASH', 'HOOK'], tags: ['#ocean #beach', '#underwater #fish'] },
    { adj: ['Sweet', 'Sugar', 'Sprinkle', 'Frosty', 'Jelly'], goods: ['CAKE', 'CANDY', 'DONUT', 'COOKIE'], bads: ['KALE', 'SOUR', 'LIMES'], tags: ['#sweets #candy', '#dessert #sugar'] },
    { adj: ['Barn', 'Harvest', 'Cluck', 'Meadow', 'Tractor'], goods: ['EGG', 'CORN', 'APPLE', 'MILK'], bads: ['MUD', 'CROW', 'WEEDS'], tags: ['#farm #country', '#harvest #animals'] },
    { adj: ['Bloom', 'Petal', 'Garden', 'Sunny', 'Green'], goods: ['ROSE', 'TULIP', 'DAISY'], bads: ['WEED', 'SLUG', 'BUG'], tags: ['#garden #flowers', '#plants #spring'] },
    { adj: ['Sprint', 'Clutch', 'Hoop', 'Pitch', 'Final'], goods: ['GOAL', 'WIN', 'MVP'], bads: ['FOUL', 'RED', 'OUT'], tags: ['#sports #game', '#athlete #score'] },
    { adj: ['Echo', 'Treble', 'Remix', 'Vinyl', 'Loop'], goods: ['NOTE', 'BEAT', 'CHORD'], bads: ['NOISE', 'STATIC', 'MUTE'], tags: ['#music #beats', '#playlist #sound'] },
    { adj: ['Dragon', 'Quest', 'Castle', 'Knight', 'Rune'], goods: ['GOLD', 'GEM', 'CROWN'], bads: ['BAT', 'TRAP', 'CURSE'], tags: ['#fantasy #quest', '#medieval #rpg'] },
    { adj: ['Rush', 'Downtown', 'Metro', 'Rooftop', 'Night'], goods: ['TAXI', 'COIN', 'TIP'], bads: ['JAM', 'FINE', 'COP'], tags: ['#city #nightlife', '#citylife #drive'] },
    { adj: ['Sunny', 'Gust', 'Frost', 'Drizzle', 'Misty'], goods: ['SUN', 'RAIN', 'BREEZE'], bads: ['HAIL', 'STORM', 'FOG'], tags: ['#weather #sky', '#clouds #nature'] },
    { adj: ['Wild', 'Safari', 'Jungle', 'Bongo', 'Canopy'], goods: ['BANANA', 'MANGO', 'LEAF'], bads: ['SNAKE', 'WEB', 'VINE'], tags: ['#jungle #wild', '#animals #safari'] },
    { adj: ['Turbo', 'Pixel', 'Circuit', 'Cyber', 'Nano'], goods: ['BOLT', 'CHIP', 'GEAR'], bads: ['RUST', 'GLITCH', 'FUSE'], tags: ['#robots #tech', '#retro #cyber'] },
    { adj: ['Cozy', 'Pillow', 'Sleepy', 'Dream', 'Blanket'], goods: ['TEA', 'COCOA', 'CAT'], bads: ['ALARM', 'COLD', 'NOISE'], tags: ['#cozy #relax', '#sleepy #comfy'] },
    { adj: ['Skate', 'Block', 'Alley', 'Spray', 'Street'], goods: ['DECK', 'TRICK', 'FLIP'], bads: ['CRACK', 'CONE', 'BAIL'], tags: ['#skate #street', '#skatepark #tricks'] }
  ];
  const MORE = ['#fyp', '#gaming', '#minigames', '#viral', '#game', '#foryou'];

  function makeCatch(sk, goods, bads, spd) {
    return Object.assign({
      sk, how: 'Drag to move. Tap to start.',
      state: 'ready', score: 0, best: 0, lives: 3, px: 0, items: [], spawn: 0, t: 0, shake: 0, flash: 0, dead: 0, floats: [], down: false,
      geom() { this.pw = Math.max(70, this.w * 0.26); this.py = this.h - 54; },
      layout() { this.geom(); this.px = clamp(this.px || this.w / 2, this.pw / 2, this.w - this.pw / 2); },
      reset() { this.geom(); this.px = this.w / 2; this.items = []; this.score = 0; this.lives = 3; this.t = 0; this.spawn = 0.4; this.floats = []; this.state = 'ready'; this.down = false; },
      enter() { this.reset(); },
      move(x) { this.px = clamp(x, this.pw / 2, this.w - this.pw / 2); },
      swipe(d) { if (!this.kick()) this.move(this.px + d * this.w * 0.2); },
      bind(cv) {
        const at = e => this.move(e.clientX - cv.getBoundingClientRect().left);
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.down = true; at(e); });
        cv.addEventListener('pointermove', e => { if (this.down || e.pointerType === 'mouse') at(e); });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { this.down = false; }));
      },
      tick(dt) {
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        this.t += dt; this.spawn -= dt;
        if (this.spawn <= 0) {
          this.spawn = Math.max(0.32, 0.9 - this.t * 0.012);
          const good = Math.random() < 0.6;
          this.items.push({ x: rand(26, this.w - 26), y: -24, vy: spd * (1 + this.t * 0.01) * rand(0.85, 1.2), good, label: good ? pick(goods) : pick(bads) });
        }
        for (let i = this.items.length - 1; i >= 0; i--) {
          const it = this.items[i]; it.y += it.vy * dt;
          if (it.y >= this.py - 12 && it.y <= this.py + 14 && Math.abs(it.x - this.px) < this.pw / 2 + 8) {
            this.items.splice(i, 1);
            if (it.good) { this.score++; this.floats.push({ t: '+1', x: it.x, y: this.py - 30, age: 0, c: 'good' }); }
            else this.hurt('-1', it.x, this.py - 30);
          } else if (it.y > this.h + 30) {
            this.items.splice(i, 1);
            if (it.good) this.hurt('MISS', it.x, this.h - 70);
          }
          if (this.state === 'dead') break;
        }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK;
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 8, 0);
        this.items.forEach(it => {
          if (it.good) { dot(c, it.x, it.y, 20, sk.pal[1]); txt(c, it.label, it.x, it.y, it.label.length > 3 ? 10 : 13, onC(sk.pal[1]), 'center', MONO); }
          else { box(c, it.x - 19, it.y - 19, 38, 38, { fill: sk.bad, r: Math.min(sk.r, 10), hard: Math.min(sk.hard, 3), soft: 0 }); txt(c, it.label, it.x, it.y, it.label.length > 3 ? 10 : 13, onC(sk.bad), 'center', MONO); }
        });
        box(c, this.px - this.pw / 2, this.py, this.pw, 20, { fill: sk.pal[2], r: Math.min(sk.r, 10), hard: Math.min(sk.hard, 3), soft: 0 });
        txt(c, 'GREG', this.px, this.py + 10, 10, onC(sk.pal[2]), 'center', MONO);
        drawFloats(c, this);
        c.restore();
        hud(c, this, 'CAUGHT', this.lives, 3);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeWhack(sk, goods, bads) {
    const cols = 3, rows = 4;
    return Object.assign({
      sk, how: 'Tap the good ones. Tap to start.',
      state: 'ready', score: 0, best: 0, lives: 3, t: 0, spawn: 0, act: [], shake: 0, flash: 0, dead: 0, floats: [],
      geom() { this.m = 14; this.top = 52; this.cw = (this.w - 2 * this.m) / cols; this.ch = (this.h - this.top - this.m) / rows; },
      layout() { this.geom(); },
      reset() { this.geom(); this.score = 0; this.lives = 3; this.t = 0; this.spawn = 0.5; this.act = []; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      cell(i) { return { x: this.m + (i % cols) * this.cw + this.cw / 2, y: this.top + Math.floor(i / cols) * this.ch + this.ch / 2 }; },
      bind(cv) { cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); this.hit(e.clientX - r.left, e.clientY - r.top); }); },
      hit(x, y) {
        if (this.kick()) return;
        for (let i = this.act.length - 1; i >= 0; i--) {
          const a = this.act[i], p = this.cell(a.i);
          if (Math.hypot(x - p.x, y - p.y) < Math.min(this.cw, this.ch) * 0.5) {
            this.act.splice(i, 1);
            if (a.good) { this.score++; this.floats.push({ t: '+1', x: p.x, y: p.y - 20, age: 0, c: 'good' }); }
            else this.hurt('-1', p.x, p.y - 20);
            return;
          }
        }
      },
      tick(dt) {
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        this.t += dt; this.spawn -= dt;
        if (this.spawn <= 0 && this.act.length < 3) {
          this.spawn = Math.max(0.35, 0.8 - this.t * 0.012);
          const used = this.act.map(a => a.i), free = [];
          for (let i = 0; i < cols * rows; i++) if (used.indexOf(i) < 0) free.push(i);
          const good = Math.random() < 0.68;
          this.act.push({ i: pick(free), good, label: good ? pick(goods) : pick(bads), age: 0, life: Math.max(0.6, 1.5 - this.t * 0.02) });
        }
        for (let i = this.act.length - 1; i >= 0; i--) {
          const a = this.act[i]; a.age += dt;
          if (a.age >= a.life) { this.act.splice(i, 1); if (a.good) { const p = this.cell(a.i); this.hurt('MISS', p.x, p.y - 20); } }
          if (this.state === 'dead') break;
        }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK;
        drawBg(c, w, h);
        for (let i = 0; i < cols * rows; i++) {
          const p = this.cell(i); c.globalAlpha = 0.35; c.fillStyle = sk.dark ? '#000000' : sk.dim;
          c.beginPath(); if (sk.sq) c.rect(p.x - this.cw * 0.3, p.y + 8, this.cw * 0.6, 8); else c.ellipse(p.x, p.y + 14, this.cw * 0.34, this.ch * 0.16, 0, 0, TAU);
          c.fill(); c.globalAlpha = 1;
        }
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, 0);
        this.act.forEach(a => {
          const p = this.cell(a.i), k = Math.min(1, a.age / 0.12), out = Math.min(1, (a.life - a.age) / 0.15), s = Math.max(0.05, Math.min(k, out)), r = Math.min(this.cw, this.ch) * 0.34 * s;
          const f = a.good ? sk.pal[1] : sk.bad;
          dot(c, p.x, p.y - 4, r, f);
          if (s > 0.7) txt(c, a.label, p.x, p.y - 4, a.label.length > 3 ? 11 : 15, onC(f), 'center', MONO);
        });
        drawFloats(c, this);
        c.restore();
        hud(c, this, 'POPPED', this.lives, 3);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeFlap(sk, goods, bads, P) {
    const PW = 54;
    return Object.assign({
      sk, how: 'Tap to flap. Tap to start.',
      state: 'ready', score: 0, best: 0, y: 0, vy: 0, pipes: [], spawn: 0, dead: 0, shake: 0, flash: 0, floats: [], off: 0, lastC: 0,
      geom() { this.bx = this.w * 0.28; this.floor = this.h - 36; },
      layout() { this.geom(); },
      reset() { this.geom(); this.y = this.h * 0.45; this.vy = 0; this.pipes = []; this.score = 0; this.spawn = 0.3; this.lastC = this.h * 0.45; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      tap() { if (this.kick()) { if (this.state === 'run') this.vy = -P.jump; return; } this.vy = -P.jump; },
      bind(cv) { cv.addEventListener('pointerdown', () => this.tap()); },
      tick(dt) {
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        this.off += P.spd * dt * (this.state === 'run' ? 1 : 0.5);
        if (this.state !== 'run') { this.y = this.h * 0.45 + Math.sin(performance.now() / 260) * 6; return; }
        this.vy += P.g * dt; this.y += this.vy * dt;
        if (this.y < 12) { this.y = 12; this.vy = 0; }
        this.spawn -= dt;
        if (this.spawn <= 0) {
          this.spawn = 1.2;
          const cc = clamp(this.lastC + rand(-110, 110), 80 + P.gap / 2, this.floor - 80 - P.gap / 2);
          this.lastC = cc; this.pipes.push({ x: this.w + 20, c: cc, passed: false, label: pick(bads) });
        }
        for (let i = this.pipes.length - 1; i >= 0; i--) {
          const p = this.pipes[i]; p.x -= P.spd * dt;
          if (p.x + PW < -10) { this.pipes.splice(i, 1); continue; }
          if (this.bx + 11 > p.x && this.bx - 11 < p.x + PW && (this.y - 11 < p.c - P.gap / 2 || this.y + 11 > p.c + P.gap / 2)) { this.shake = 0.8; this.flash = 0.5; this.finish(); return; }
          if (!p.passed && p.x + PW < this.bx - 11) { p.passed = true; this.score++; }
        }
        if (this.y + 11 > this.floor) { this.y = this.floor - 11; this.shake = 0.8; this.flash = 0.5; this.finish(); }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, hg = P.gap / 2, sk = SK, flat = { r: 0, hard: 0, soft: 0 };
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 8, rand(-1, 1) * this.shake * 8);
        this.pipes.forEach(p => {
          const lo = p.c + hg, lh = this.floor - lo;
          box(c, p.x, -8, PW, p.c - hg + 8, Object.assign({ fill: sk.pal[1] }, flat));
          box(c, p.x, lo, PW, lh, Object.assign({ fill: sk.pal[1] }, flat));
          box(c, p.x - 4, p.c - hg - 18, PW + 8, 18, { fill: sk.pal[0], r: Math.min(sk.r, 5), hard: 0, soft: 0 });
          box(c, p.x - 4, lo, PW + 8, 18, { fill: sk.pal[0], r: Math.min(sk.r, 5), hard: 0, soft: 0 });
          txt(c, p.label, p.x + PW / 2, p.c - hg - 9, 9, onC(sk.pal[0]), 'center', MONO);
          txt(c, p.label, p.x + PW / 2, lo + 9, 9, onC(sk.pal[0]), 'center', MONO);
        });
        box(c, -6, this.floor, w + 72, h - this.floor + 156, Object.assign({ fill: sk.panel }, flat));
        c.fillStyle = sk.dim; c.globalAlpha = 0.35; for (let x = -(this.off % 40); x < w; x += 40) c.fillRect(x, this.floor + 12, 20, 4); c.globalAlpha = 1;
        c.save(); c.translate(this.bx, this.y); c.rotate(clamp(this.vy / 700, -0.5, 0.9));
        dot(c, 0, 0, 12, sk.pal[2]);
        c.fillStyle = sk.fg; c.beginPath(); c.arc(4, -3, 2.5, 0, TAU); c.fill();
        c.fillStyle = sk.pal[0]; c.fillRect(-12, 2, 14, 5);
        c.restore();
        c.restore();
        txt(c, String(this.score), w / 2, 56, 50, sk.fg, 'center');
        txt(c, 'BEST ' + this.best, w - 14, 20, 11, sk.dim, 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeBridge(sk, goods, bads, P) {
    return Object.assign({
      sk, hold: true, how: 'Hold to build. Tap to start.',
      state: 'ready', phase: 'idle', score: 0, best: 0, cur: null, nxt: null, len: 0, ang: 0, hx: 0, hy: 0, vy: 0, tx: 0, rem: 0, perfect: false, dead: 0, floats: [], flash: 0, shake: 0,
      geom() { this.py = this.h * 0.66; this.anchor = Math.min(this.w * 0.28, 100); },
      layout() { this.geom(); },
      mkNext() {
        const prevR = this.cur.x + this.cur.w;
        const gap = Math.min(rand(40, Math.min(this.w * 0.5, 100 + this.score * 6)), this.w - 40 - prevR);
        const nx = prevR + Math.max(30, gap);
        const wd = Math.min(rand(Math.max(34, 80 - this.score * 2), 110), Math.max(34, this.w - 6 - nx));
        this.nxt = { x: nx, w: wd };
      },
      reset() {
        this.geom(); this.cur = { x: this.anchor - 70, w: 70 }; this.mkNext();
        this.len = 0; this.ang = 0; this.hx = this.cur.x + this.cur.w - 10; this.hy = 0; this.vy = 0; this.phase = 'idle'; this.state = 'ready'; this.score = 0; this.floats = [];
      },
      enter() { this.reset(); },
      down() { if (this.kick()) return; if (this.phase === 'idle') this.phase = 'grow'; },
      up() { if (this.phase === 'grow') this.phase = 'fall'; },
      tap() { if (this.phase === 'grow') this.up(); else this.down(); },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { this.down(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => this.up()));
        cv.addEventListener('contextmenu', e => e.preventDefault());
      },
      tick(dt) {
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        switch (this.phase) {
          case 'grow': this.len = Math.min(this.h * 0.72, this.len + P.grow * dt); break;
          case 'fall':
            this.ang += 3.8 * dt;
            if (this.ang >= Math.PI / 2) {
              this.ang = Math.PI / 2;
              const tip = this.cur.x + this.cur.w + this.len;
              if (tip >= this.nxt.x && tip <= this.nxt.x + this.nxt.w) { this.phase = 'walk'; this.tx = this.nxt.x + this.nxt.w - 10; this.perfect = Math.abs(tip - (this.nxt.x + this.nxt.w / 2)) < 5; }
              else { this.phase = 'fail'; this.tx = tip; }
            }
            break;
          case 'walk':
            this.hx = Math.min(this.tx, this.hx + 280 * dt);
            if (this.hx >= this.tx) {
              const add = this.perfect ? 2 : 1; this.score += add;
              this.floats.push({ t: this.perfect ? 'PERFECT +2' : '+1', x: this.hx, y: this.py - 50, age: 0, c: 'good' });
              this.phase = 'scroll'; this.rem = (this.nxt.x + this.nxt.w) - this.anchor;
            }
            break;
          case 'scroll': {
            const d = Math.min(Math.max(this.rem, 0), 520 * dt); this.rem -= d; this.cur.x -= d; this.nxt.x -= d; this.hx -= d;
            if (this.rem <= 0.01) { this.cur = this.nxt; this.len = 0; this.ang = 0; this.mkNext(); this.phase = 'idle'; }
            break;
          }
          case 'fail':
            this.hx = Math.min(this.tx, this.hx + 280 * dt);
            if (this.hx >= this.tx) { this.phase = 'drop'; this.vy = 0; }
            break;
          case 'drop':
            this.vy += 1800 * dt; this.hy += this.vy * dt; this.ang = Math.min(Math.PI, this.ang + 5 * dt);
            if (this.hy > this.h * 0.4) { this.phase = 'done'; this.shake = 0.6; this.finish(); }
            break;
        }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, py = this.py, sk = SK;
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 7, rand(-1, 1) * this.shake * 7);
        [this.cur, this.nxt].forEach((p, k) => {
          if (!p) return;
          box(c, p.x, py, p.w, h - py + 158, { fill: sk.pal[1], r: 0, hard: Math.min(sk.hard, 4), soft: 0 });
          c.fillStyle = sk.pal[0]; c.fillRect(p.x, py, p.w, 6);
          if (k === 1 && this.phase !== 'scroll') dot(c, p.x + p.w / 2, py + 3, 3.5, sk.bad, { lw: 0 });
        });
        const bx = this.cur.x + this.cur.w;
        if (this.len > 0) {
          c.strokeStyle = sk.fg; c.lineWidth = 5; c.lineCap = 'butt';
          c.beginPath(); c.moveTo(bx, py); c.lineTo(bx + this.len * Math.sin(this.ang), py - this.len * Math.cos(this.ang)); c.stroke();
        }
        const hy = py - 16 + this.hy;
        box(c, this.hx - 9, hy - 14, 18, 20, { fill: sk.pal[3], r: 7, hard: 0, soft: 0, lw: sk.lw ? 1.5 : 0 });
        c.fillStyle = '#f1c9a5'; c.beginPath(); c.arc(this.hx, hy - 20, 7, 0, TAU); c.fill();
        c.fillStyle = sk.pal[2]; c.beginPath(); c.arc(this.hx, hy - 22, 8, Math.PI, 0); c.fill();
        drawFloats(c, this);
        c.restore();
        txt(c, String(this.score), w / 2, 56, 50, sk.fg, 'center');
        txt(c, 'BEST ' + this.best, w - 14, 20, 11, sk.dim, 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  const lw = a => a.map(x => x.toLowerCase()).join(' and ');
  const TEMPLATES = [
    { kind: 'catch', suffix: ['Catch', 'Grab', 'Haul', 'Net'], blurb: (g, b) => 'Drag to catch the ' + lw(g) + '. Dodge the ' + lw(b) + '.', make: (sk, g, b) => makeCatch(sk, g, b, rand(165, 215)) },
    { kind: 'whack', suffix: ['Whack', 'Pop', 'Smash', 'Tap'], blurb: (g, b) => 'Tap the ' + lw(g) + '. Leave the ' + lw(b) + ' alone.', make: (sk, g, b) => makeWhack(sk, g, b) },
    { kind: 'flap', suffix: ['Flap', 'Glide', 'Hover', 'Float'], blurb: (g, b) => 'Tap to fly. Squeeze past the ' + lw(b) + '.', make: (sk, g, b) => makeFlap(sk, g, b, { g: rand(1400, 1650), jump: rand(430, 470), gap: rand(150, 180), spd: rand(175, 215) }) },
    { kind: 'bridge', suffix: ['Bridge', 'Span', 'Gap', 'Leap'], blurb: () => 'Hold to build the bridge. Let go to cross.', make: (sk, g, b) => makeBridge(sk, g, b, { grow: rand(250, 330) }) },
    { kind: 'snake', suffix: ['Serpent', 'Snake', 'Loop', 'Slither'], blurb: g => 'Swipe to steer. Eat the ' + lw(g) + '.', make: (sk, g) => makeSnake(sk, g) },
    { kind: 'break', suffix: ['Breaker', 'Smash', 'Wall', 'Brick'], blurb: () => 'Twenty levels, seven power-ups, four bosses.', make: (sk, g, b) => makeBreak(sk, g, b) },
    { kind: 'simon', suffix: ['Memory', 'Echo', 'Repeat', 'Recall'], blurb: () => 'Watch the pattern, then repeat it.', make: (sk, g, b) => makeSimon(sk, shuf(g.concat(b)).slice(0, 4).concat(['SUN', 'MOON', 'STAR', 'CLOUD']).slice(0, 4)) },
    { kind: 'hl', suffix: ['Hunch', 'Odds', 'Guess', 'Stats'], blurb: () => 'Higher or lower? Guess the bigger number.', make: sk => makeHL(sk) },
    { kind: 'beat', suffix: ['Beat', 'Drop', 'Rhythm', 'Groove'], blurb: () => 'Tap the lane when the block lands.', make: sk => makeBeat(sk) },
    { kind: 'sling', suffix: ['Launch', 'Sling', 'Orbit', 'Shot'], blurb: g => 'Pull back, let go, knock the towers down and get every ' + lw(g.slice(0, 1)) + '.', make: (sk, g) => makeSling(sk, g[0]) },
    { kind: 'pong', suffix: ['Rally', 'Smash', 'Serve', 'Volley'], blurb: () => 'Pong, but it keeps getting faster.', make: sk => makePong(sk) },
    { kind: 'merge', suffix: ['Merge', 'Combine', 'Fuse', 'Stack'], blurb: () => 'Swipe to merge the tiles and go as high as you can.', make: sk => makeMerge(sk) },
    { kind: 'hop', suffix: ['Hop', 'Bounce', 'Climb', 'Spring'], blurb: () => 'Drag left and right and keep bouncing up.', make: sk => makeHop(sk) },
    { kind: 'slice', suffix: ['Slice', 'Slash', 'Chop', 'Cut'], blurb: (g, b) => 'Swipe through the ' + lw(g) + '. Never the bombs.', make: (sk, g, b) => makeSlice(sk, g.slice(0, 3), b) },
    { kind: 'worm', suffix: ['Worm', 'Slither', 'Wriggle', 'Noodle'], blurb: () => 'Steer your worm. Eat dots. Avoid the other worms.', make: sk => makeWorm(sk) },
    { kind: 'blobs', suffix: ['Blobs', 'Cells', 'Gobble', 'Munch'], blurb: () => 'Eat smaller blobs and grow. Avoid the bigger ones.', make: sk => makeBlobs(sk) },
    { kind: 'hole', suffix: ['Hole', 'Sinkhole', 'Gulp', 'Vortex'], blurb: g => 'Swallow the ' + lw(g.slice(0, 2)) + ' and everything else. Grow fast.', make: (sk, g) => makeHole(sk, g) },
    { kind: 'quest', suffix: ['Quest', 'Dungeon', 'Crawl', 'Keep'], blurb: () => 'Find the key, unlock the door, beat the boss.', make: sk => makeQuest(sk) },
    { kind: 'gregle', suffix: ['Word', 'Guess', 'Lexi', 'Letters'], blurb: () => 'Guess the five-letter word in six tries.', make: sk => makeGregle(sk) },
    { kind: 'blocks', suffix: ['Blocks', 'Fall', 'Stack', 'Drop'], blurb: () => 'Turn the falling blocks and clear the lines.', make: sk => makeBlocks(sk) },
    { kind: 'sweeper', suffix: ['Sweep', 'Mines', 'Dig', 'Flag'], blurb: () => 'Dig up the safe squares. Do not hit a mine.', make: sk => makeSweeper(sk) },
    { kind: 'four', suffix: ['Four', 'Connect', 'Discs', 'Drop'], blurb: () => 'Connect four discs before the computer does, or play a friend online.', make: sk => makeFour(sk, { mp: true }) },
    { kind: 'shooter', suffix: ['Blaster', 'Shooter', 'Run', 'Strike'], blurb: g => 'Fly, shoot, and grab the upgrades.', make: sk => makeShooter(sk) },
    { kind: 'putt', suffix: ['Putt', 'Golf', 'Links', 'Green'], blurb: () => 'Six holes of mini golf. Pull back and let go.', make: sk => makePutt(sk) },
    { kind: 'clicker', suffix: ['Clicker', 'Tapper', 'Idle', 'Farm'], blurb: () => 'Tap to earn. Buy upgrades to earn more.', make: sk => makeClicker(sk) },
    { kind: 'crush', suffix: ['Crush', 'Match', 'Pop', 'Swap'], blurb: () => 'Match three gems. You have 20 moves.', make: sk => makeCrush(sk) },
    { kind: 'munch', suffix: ['Munch', 'Maze', 'Chomp', 'Gobble'], blurb: () => 'Eat every dot. Avoid the ghosts.', make: sk => makeMunch(sk) },
    { kind: 'td', suffix: ['Defense', 'Towers', 'Line', 'Guard'], blurb: () => 'Build turrets and stop every wave.', make: sk => makeTD(sk) },
    { kind: 'road', suffix: ['Rush', 'Drive', 'Traffic', 'Highway'], blurb: () => 'Weave through traffic. Do not crash.', make: sk => makeRoad(sk) },
    { kind: 'type', suffix: ['Typer', 'Words', 'Keys', 'Type'], blurb: () => 'Type the falling words before they land.', make: sk => makeTypeRush(sk) },
    { kind: 'pairs', suffix: ['Pairs', 'Flip', 'Match', 'Memory'], blurb: () => 'Flip cards and find the matching pairs.', make: sk => makePairs(sk) },
    { kind: 'cross', suffix: ['Lanes', 'Crossing', 'Dash', 'Hopper'], blurb: () => 'Tap to hop, swipe to sidestep. Mind the trains.', make: sk => makeCross(sk) },
    /* more engines that were only hand-made before; each one is re-skinned by a different "author" like the rest */
    { kind: 'rocks', suffix: ['Rocks', 'Debris', 'Meteors', 'Shards'], blurb: () => 'Drag to fly. Your ship fires on its own. Split every rock down to dust.', make: sk => makeRocks(sk) },
    { kind: 'river', suffix: ['Ribbit', 'Pond', 'Stream', 'Lily'], blurb: () => 'Cross the road, hop the river, make it home.', make: sk => makeRiver(sk) },
    { kind: 'fishing', suffix: ['Angler', 'Reel', 'Cast', 'Bobber'], blurb: () => 'Drag your hook through the deep. Big catches are worth more.', make: sk => makeFishing(sk) },
    { kind: 'wobble', suffix: ['Wobble', 'Topple', 'Skyscraper', 'Tower'], blurb: () => 'Stack the blocks as high as you can. Miss the edge and it falls off.', make: sk => makeWobble(sk) },
    { kind: 'race', suffix: ['Circuit', 'Laps', 'Racer', 'Grid'], blurb: () => 'Three laps, seven rivals. Hold to turn, hold longer to drift, let go for a boost.', make: sk => makeGP(sk) },
    { kind: 'blast', suffix: ['Fit', 'Tiles', 'Pieces', 'Jam'], blurb: () => 'Drag blocks onto the board. Fill rows and columns to clear them.', make: sk => makeBlast(sk) },
    { kind: 'circles', suffix: ['Circles', 'Pulse', 'Dots', 'Rings'], blurb: () => 'Tap the circles on the beat. Ranks go from D to SS.', make: sk => makeCircleBeat(sk) },
    { kind: 'plinko', suffix: ['Pegs', 'Plink', 'Cascade', 'Chance'], blurb: () => 'Drop balls down the pegs and chase the big slots.', make: sk => makePlinko(sk) },
    { kind: 'fruit', fam: 'merge', suffix: ['Harvest', 'Bin', 'Squish', 'Pile'], blurb: () => 'Drop things in the bin. Matching ones merge into bigger ones.', make: sk => makeFruitMerge(sk) },
    { kind: 'darts', suffix: ['Darts', 'Bullseye', 'Toss', 'Board'], blurb: () => 'Hold to steady your aim, let go to throw.', make: sk => makeDarts(sk) },
    { kind: 'bowling', suffix: ['Bowl', 'Pins', 'Alley', 'Roll'], blurb: () => 'Slide your ball, flick it up the lane and knock them all down.', make: sk => makeBowling(sk) },
    { kind: 'pinball', suffix: ['Pinball', 'Flipper', 'Bumper', 'Tilt'], blurb: () => 'Drop targets, a lock and 3-ball multiball. Left side, left flipper. Right side, right flipper.', make: sk => makePinball(sk) },
    { kind: 'survive', suffix: ['Survivors', 'Night', 'Horde', 'Siege'], blurb: () => 'Walk, let your weapons do the rest, and make it to dawn.', make: sk => makeSurvive(sk) },
    { kind: 'hanoi', suffix: ['Hanoi', 'Transfer', 'Rings', 'Spire'], blurb: () => 'Move the whole stack to the far peg. Small on big only.', make: sk => makeHanoi(sk) },
    { kind: 'sudoku', suffix: ['Sudoku', 'Digits', 'Numbers', 'Squares'], blurb: () => 'A fresh number puzzle every time. Three mistakes allowed.', make: sk => makeSudoku(sk) },
    { kind: 'wordsearch', suffix: ['Search', 'Seek', 'Hunt', 'Finder'], blurb: () => 'Hidden words, ninety seconds. Drag across the letters.', make: sk => makeWordSearch(sk) },
    { kind: 'ttt', suffix: ['Noughts', 'Crosses', 'XO', 'Tic'], blurb: () => 'Three in a row. Easy, normal or impossible.', make: sk => makeTTT(sk) },
    { kind: 'checkers', suffix: ['Checkers', 'Draughts', 'Kings', 'Jumps'], blurb: () => 'Classic checkers against the computer. Jumps are forced.', make: sk => makeCheckers(sk) },
    { kind: 'fleet', suffix: ['Fleet', 'Armada', 'Harbor', 'Sonar'], blurb: () => 'Hunt the hidden ships before they hunt yours.', make: sk => makeFleet(sk) },
    { kind: 'solitaire', suffix: ['Solitaire', 'Patience', 'Cards', 'Deal'], blurb: () => 'Tap or drag cards. Undo is free.', make: sk => makeSolitaire(sk) },
    { kind: 'kitchen', suffix: ['Orders', 'Kitchen', 'Diner', 'Plate'], blurb: () => 'Build orders in the exact order. Customers do not wait forever.', make: sk => makeOrder(sk) },
    { kind: 'encore', suffix: ['Encore', 'Strum', 'Tempo', 'Notes'], blurb: () => 'Four lanes, notes falling, tempo rising. Hold your combo.', make: sk => makeEncore(sk) },
    { kind: 'boss', suffix: ['Boss', 'Barrage', 'Phase', 'Bullets'], blurb: () => 'One boss, three phases, endless bullets. Drag to dodge.', make: sk => makeBoss(sk) },
    { kind: 'dash', suffix: ['Spikes', 'Cube', 'Jumper', 'Sprinter'], blurb: () => 'Tap to jump over spikes and walls. One mistake and you restart.', make: sk => makeDash(sk) }
  ];

