  /* ----- Snail Siege: plant a garden to stop snails crawling down 5 lanes (inspired by lane-defense garden games).
     Lanes run top to bottom so it fits a phone held upright. Rows are floats: 0 = top hedge, 8 = the fence. ----- */
  function makeSiege(sk) {
    const KEY = 'snailsiege', LN = 5, RW = 8;
    const PL = [
      { k: 'dew', n: 'Dewbloom', cost: 50, cd: 7, hp: 300, lv: 1 },
      { k: 'spit', n: 'Seed Spitter', cost: 100, cd: 7, hp: 300, lv: 1 },
      { k: 'wall', n: 'Pumpkin', cost: 50, cd: 24, hp: 4000, lv: 2 },
      { k: 'chili', n: 'Chili Pop', cost: 125, cd: 32, hp: 9999, lv: 3 },
      { k: 'mint', n: 'Frost Mint', cost: 175, cd: 7, hp: 300, lv: 4 },
      { k: 'twin', n: 'Twin Spitter', cost: 200, cd: 7, hp: 300, lv: 5 },
    ];
    const EN = { snail: { hp: 200, sp: 0.17, eat: 100 }, shell: { hp: 200, ar: 380, sp: 0.15, eat: 100 }, slug: { hp: 120, sp: 0.3, eat: 70 }, beetle: { hp: 1300, sp: 0.12, eat: 220 }, boss: { hp: 4200, sp: 0.085, eat: 400 } };
    const FN = s => QG.F(s, '"Baloo 2",Fredoka,sans-serif', 800);
    return Object.assign({
      sk, title: 'Snail Siege', how: 'Snails are coming for your garden. Tap a seed card, then a square to plant it. Dewblooms make dew, tap the drops to collect them.', fsAspect: 0.66,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      level: Math.max(1, QG.load(KEY, 1) | 0), dew: 150, G: [], E: [], S: [], drops: [], cds: [], sel: -1, t: 0, spawnT: 0, spawned: 0, N: 0, gn: [], runG: [], fx: [], bm: [], won: false, banner: '', bannerT: 0, finalDone: false, skyT: 8,
      geom() {
        const w = this.w, h = this.h, top = 58, bot = 98, fence = 30;
        this.cs = Math.floor(Math.max(30, Math.min((w - 12) / LN, (h - top - bot - fence - 26) / RW)));
        this.gx = Math.round((w - this.cs * LN) / 2); this.gy = Math.round(top + 20 + Math.max(0, (h - top - bot - fence - 20 - this.cs * RW) * 0.4)); this.fy = this.gy + this.cs * RW;
        const avail = PL.filter(p => p.lv <= this.level).length + 1, cw = Math.min(64, (w - 16 - (avail - 1) * 6) / avail);
        this.cards = []; for (let i = 0; i < avail; i++) this.cards.push({ x: w / 2 - (avail * cw + (avail - 1) * 6) / 2 + i * (cw + 6), y: this.fy + fence + 12, w: cw, h: Math.min(80, h - this.fy - fence - 18) });
      },
      layout() { this.geom(); },
      reset() {
        this.geom(); const L = this.level; this.best = Math.max(this.best, L - 1);
        this.dew = 150; this.G = []; for (let l = 0; l < LN; l++) this.G.push(new Array(RW).fill(null)); this.E = []; this.S = []; this.drops = []; this.fx = []; this.bm = []; this.runG = [];
        this.cds = PL.map(() => 0); this.cds[2] = 0; this.sel = -1; this.t = 0; this.spawnT = 18; this.spawned = 0; this.N = 7 + L * 4; this.fin = 4 + L; this.gn = new Array(LN).fill(1); this.won = false; this.finalDone = false; this.banner = ''; this.skyT = 7; this.score = L; this.state = 'ready';
        const nw = PL.find(p => p.lv === L && L > 1); this.unlockMsg = nw ? 'New plant: ' + nw.n + '!' : '';
      },
      enter() { if (this.state !== 'run') this.reset(); },
      cellAt(p) { const l = Math.floor((p[0] - this.gx) / this.cs), r = Math.floor((p[1] - this.gy) / this.cs); return l >= 0 && l < LN && r >= 0 && r < RW ? [l, r] : null; },
      cx(l) { return this.gx + (l + 0.5) * this.cs; }, cy(r) { return this.gy + (r + 0.5) * this.cs; },
      pickType() {
        const L = this.level, pool = ['snail', 'snail', 'snail']; if (L >= 2) pool.push('slug', 'snail'); if (L >= 3) pool.push('shell', 'shell'); if (L >= 4) pool.push('beetle'); if (L >= 6) pool.push('shell', 'beetle', 'slug'); return pick(pool);
      },
      spawn(type) { const D = EN[type], l = (Math.random() * LN) | 0, k = 1 + Math.max(0, this.level - 6) * 0.08; this.E.push({ type, l, y: -0.7 - Math.random() * 0.4, hp: D.hp * k, ar: (D.ar || 0) * k, max: D.hp * k, sp: D.sp * (0.92 + Math.random() * 0.16), eat: D.eat, slow: 0, hit: 0, wob: Math.random() * 6 }); this.spawned++; },
      tap(p) {
        if (this.kick()) return; if (this.state !== 'run') return;
        for (let i = this.drops.length - 1; i >= 0; i--) { const d = this.drops[i]; if (!d.got && Math.hypot(p[0] - d.x, p[1] - d.y) < 30) { this.grab(d); return; } }
        for (let i = 0; i < this.cards.length; i++) if (QG.hit(this.cards[i], p)) { const shovel = i === this.cards.length - 1; if (shovel) { this.sel = this.sel === 99 ? -1 : 99; } else if (this.sel === i) this.sel = -1; else if (this.dew >= PL[i].cost && this.cds[i] <= 0) this.sel = i; else { sfx(160, 0.05, 0.03, 'square'); this.floats.push({ t: this.cds[i] > 0 ? 'recharging' : 'need more dew', x: this.cards[i].x + this.cards[i].w / 2, y: this.cards[i].y - 8, age: 0, c: 'bad' }); } sfx(600, 0.03, 0.03, 'sine'); return; }
        const cell = this.cellAt(p); if (!cell) return; const [l, r] = cell;
        if (this.sel === 99) { if (this.G[l][r]) { this.G[l][r] = null; sfx(220, 0.06, 0.04, 'triangle'); } this.sel = -1; return; }
        if (this.sel >= 0 && !this.G[l][r]) { const P = PL[this.sel]; if (this.dew < P.cost) { this.sel = -1; return; } this.dew -= P.cost; this.cds[this.sel] = P.cd; this.G[l][r] = { k: P.k, hp: P.hp, max: P.hp, t: P.k === 'dew' ? 5 : 0.3, age: 0, fuse: 0.75 }; this.sel = -1; sfx(330, 0.08, 0.05, 'triangle'); QG.parts(this.fx, this.cx(l), this.cy(r) + this.cs * 0.25, 8, ['#7a5230', '#9b6b40', '#5c3b20'], 140, 0.4); }
      },
      grab(d) { d.got = 0.001; sfx(880, 0.06, 0.04, 'sine'); },
      bind(cv) { cv.addEventListener('pointerdown', e => this.tap(ptrPos(cv, e))); },
      key(e) { if (e.type !== 'keydown') return false; const n = parseInt(e.key, 10); if (n >= 1 && n <= this.cards.length) { const c = this.cards[n - 1]; this.tap([c.x + 2, c.y + 2]); return true; } if (e.code === 'Space' || e.code === 'Enter') { if (this.kick()) return true; } return false; },
      tick(dt) {
        this.decay(dt); dt = Math.min(dt, 0.05); this.t += dt; QG.stepParts(this.fx, dt, 500); this.bannerT = Math.max(0, this.bannerT - dt);
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        const cs = this.cs;
        this.cds = this.cds.map(v => Math.max(0, v - dt));
        // dew from the sky
        this.skyT -= dt; if (this.skyT <= 0) { this.skyT = rand(8, 11); const l = (Math.random() * LN) | 0, r = (Math.random() * RW) | 0; this.drops.push({ x: this.cx(l) + rand(-8, 8), y: this.gy - 20, ty: this.cy(r), age: 0 }); }
        for (const d of this.drops) { d.age += dt; if (d.got) { d.got += dt; continue; } if (d.y < d.ty) d.y = Math.min(d.ty, d.y + 70 * dt); if (d.age > 9) this.grab(d); }
        for (let i = this.drops.length - 1; i >= 0; i--) if (this.drops[i].got > 0.45) { this.dew += 25; this.drops.splice(i, 1); }
        // spawning
        if (this.spawned < this.N - this.fin) { this.spawnT -= dt; if (this.spawnT <= 0) { this.spawn(this.pickType()); if (this.spawned > 3 && Math.random() < 0.25 + this.level * 0.03) this.spawn(this.pickType()); this.spawnT = Math.max(3.2, 11 - this.level * 0.6) * rand(0.75, 1.2); if (this.spawned >= this.N - this.fin) { this.spawnT = 8; this.banner = 'A huge wave of snails is coming!'; this.bannerT = 3; sfx(200, 0.4, 0.05, 'sawtooth'); } } }
        else if (this.spawned < this.N) { this.spawnT -= dt; if (this.spawnT <= 0) { const boss = this.level % 5 === 0 && this.spawned === this.N - 1; this.spawn(boss ? 'boss' : this.pickType()); this.spawnT = 0.7; } }
        // plants
        for (let l = 0; l < LN; l++) for (let r = 0; r < RW; r++) {
          const g = this.G[l][r]; if (!g) continue; g.age += dt;
          if (g.k === 'dew') { g.t -= dt; if (g.t <= 0) { g.t = 11; this.drops.push({ x: this.cx(l) + rand(-6, 6), y: this.cy(r) - cs * 0.2, ty: this.cy(r) + cs * 0.15, age: 0 }); sfx(700, 0.05, 0.02, 'sine'); } }
          else if (g.k === 'spit' || g.k === 'mint' || g.k === 'twin') {
            g.t -= dt; const tgt = this.E.some(e => e.l === l && e.y < r + 0.3 && e.y > -0.6 && e.hp > 0);
            if (g.t <= 0 && tgt) { g.t = 1.4; g.kick = 0.15; this.S.push({ l, y: r + 0.2, dmg: 20, ice: g.k === 'mint' }); if (g.k === 'twin') this.S.push({ l, y: r + 0.55, dmg: 20 }); sfx(g.k === 'mint' ? 900 : 520, 0.03, 0.02, 'triangle'); }
            if (g.kick) g.kick = Math.max(0, g.kick - dt);
          } else if (g.k === 'chili') { g.fuse -= dt; if (g.fuse <= 0) { this.G[l][r] = null; this.E.forEach(e => { if (Math.abs(e.l - l) <= 1 && Math.abs(e.y - r) < 1.5) { e.hp -= 1800; e.hit = 0.2; } }); this.shake = 0.7; this.bm.push({ x: this.cx(l), y: this.cy(r), t: 0 }); QG.parts(this.fx, this.cx(l), this.cy(r), 34, ['#ff3b1f', '#ff9f1c', '#ffd23f', '#ffffff'], 380, 0.7); sfx(90, 0.4, 0.09, 'sawtooth'); buzz(40); } }
        }
        // seeds
        for (const s of this.S) { s.y -= 7 * dt; const e = this.E.filter(e => e.l === s.l && e.hp > 0 && e.y > -0.6 && s.y <= e.y + 0.35 && s.y >= e.y - 0.6).sort((a, b) => b.y - a.y)[0];
          if (e) { s.done = true; if (e.ar > 0) { e.ar -= s.dmg; if (e.ar < 0) { e.hp += e.ar; e.ar = 0; sfx(1200, 0.04, 0.03, 'square'); } else sfx(1500, 0.02, 0.02, 'square'); } else e.hp -= s.dmg; e.hit = 0.1; if (s.ice) e.slow = 4; QG.parts(this.fx, this.cx(s.l), this.gy + s.y * cs, 3, s.ice ? ['#bff4ff', '#ffffff'] : ['#8bd35a', '#d7f59b'], 90, 0.25); } else if (s.y < -1) s.done = true; }
        this.S = this.S.filter(s => !s.done);
        // snails
        for (const e of this.E) {
          if (e.hp <= 0) continue; e.hit = Math.max(0, e.hit - dt); e.slow = Math.max(0, e.slow - dt); e.wob += dt;
          let eating = null; for (let r = 0; r < RW; r++) { const g = this.G[e.l][r]; if (g && e.y + 0.42 >= r + 0.15 && e.y < r + 0.85) { eating = g; e.er = r; break; } }
          const sp = e.sp * (e.slow ? 0.5 : 1);
          if (eating) { eating.hp -= e.eat * (e.slow ? 0.5 : 1) * dt; eating.bit = 0.1; e.chew = (e.chew || 0) + dt; if (Math.floor(e.chew * 3) !== Math.floor((e.chew - dt) * 3)) sfx(160, 0.03, 0.015, 'square'); if (eating.hp <= 0) { this.G[e.l][e.er] = null; sfx(120, 0.1, 0.04, 'triangle'); } }
          else e.y += sp * dt;
          if (e.y >= RW - 0.05) { if (this.gn[e.l]) { this.gn[e.l] = 0; this.runG.push({ l: e.l, y: RW + 0.2 }); sfx(300, 0.3, 0.05, 'square'); } else if (e.y >= RW + 0.35 && !this.won) { this.lose(); return; } }
        }
        for (const g of this.runG) { g.y -= 6 * dt; this.E.forEach(e => { if (e.l === g.l && e.hp > 0 && e.y > g.y - 0.5 && e.y < g.y + 0.5) { e.hp = 0; QG.parts(this.fx, this.cx(e.l), this.gy + e.y * cs, 10, ['#e8f0a0', '#c9d46a'], 200, 0.5); } }); }
        this.runG = this.runG.filter(g => g.y > -1.5);
        for (const e of this.E) if (e.hp <= 0 && !e.gone) { e.gone = 0.001; sfx(260, 0.08, 0.03, 'sine'); }
        this.E.forEach(e => { if (e.gone) e.gone += dt; }); this.E = this.E.filter(e => !e.gone || e.gone < 0.5);
        if (this.spawned >= this.N && !this.E.some(e => e.hp > 0) && !this.won) { this.won = true; this.level++; QG.save(KEY, this.level); this.best = Math.max(this.best, this.level - 1); this.score = this.level - 1; this.state = 'dead'; this.dead = 0; this.msg = 'Garden saved!'; JING('win'); }
      },
      lose() { this.state = 'dead'; this.dead = 0; this.won = false; this.msg = 'The snails got into the garden.'; this.flash = 0.5; JING('over'); },
      /* ---------- art ---------- */
      plant(c, k, x, y, s, g) {
        const t = this.t + x * 0.01, bob = Math.sin(t * 3) * s * 0.03, hurt = g && g.bit ? 1 : 0;
        c.save(); c.translate(x, y + bob); if (hurt) c.translate(rand(-1, 1), 0);
        c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, s * 0.32, s * 0.3, s * 0.09, 0, 0, TAU); c.fill();
        if (k === 'dew') { c.strokeStyle = '#3d8f3a'; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(0, s * 0.32); c.lineTo(0, 0); c.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.4; c.fillStyle = i % 2 ? '#7cc8ff' : '#a6dcff'; c.beginPath(); c.ellipse(Math.cos(a) * s * 0.17, -s * 0.06 + Math.sin(a) * s * 0.17, s * 0.13, s * 0.08, a, 0, TAU); c.fill(); } c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, -s * 0.06, s * 0.1, 0, TAU); c.fill(); c.fillStyle = '#4bb3ff'; c.beginPath(); c.moveTo(0, -s * 0.15); c.quadraticCurveTo(s * 0.07, -s * 0.04, 0, -s * 0.0); c.quadraticCurveTo(-s * 0.07, -s * 0.04, 0, -s * 0.15); c.fill(); if (g && g.t < 1.2) { c.globalAlpha = 0.35 + 0.3 * Math.sin(this.t * 12); c.fillStyle = '#d9f1ff'; c.beginPath(); c.arc(0, -s * 0.06, s * 0.3, 0, TAU); c.fill(); c.globalAlpha = 1; } }
        else if (k === 'spit' || k === 'mint' || k === 'twin') {
          const body = k === 'mint' ? '#8fe0d0' : '#5cbf45', dark = k === 'mint' ? '#4aa898' : '#3a8f2c', kick = g && g.kick ? g.kick * s * 0.4 : 0;
          c.fillStyle = dark; c.beginPath(); c.ellipse(-s * 0.18, s * 0.18, s * 0.17, s * 0.07, -0.5, 0, TAU); c.ellipse(s * 0.18, s * 0.18, s * 0.17, s * 0.07, 0.5, 0, TAU); c.fill();
          c.strokeStyle = dark; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(0, s * 0.3); c.lineTo(0, s * 0.02); c.stroke();
          const heads = k === 'twin' ? [-s * 0.14, s * 0.14] : [0];
          heads.forEach(hx => { c.fillStyle = body; c.beginPath(); c.arc(hx, -s * 0.06 + kick, s * (k === 'twin' ? 0.15 : 0.19), 0, TAU); c.fill(); c.fillStyle = dark; c.beginPath(); c.ellipse(hx, -s * 0.24 + kick, s * 0.09, s * 0.06, 0, 0, TAU); c.fill(); c.fillStyle = '#1b3a14'; c.beginPath(); c.ellipse(hx, -s * 0.25 + kick, s * 0.055, s * 0.035, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx - s * 0.06, -s * 0.06, s * 0.04, 0, TAU); c.arc(hx + s * 0.06, -s * 0.06, s * 0.04, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(hx - s * 0.06, -s * 0.08, s * 0.02, 0, TAU); c.arc(hx + s * 0.06, -s * 0.08, s * 0.02, 0, TAU); c.fill(); });
          if (k === 'mint') { c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; c.fillRect(Math.cos(a) * s * 0.28 - 1, Math.sin(a) * s * 0.2 - s * 0.05, 2, 2); } }
        } else if (k === 'wall') {
          const dmg = g ? 1 - g.hp / g.max : 0; c.fillStyle = '#3a8f2c'; c.fillRect(-s * 0.03, -s * 0.34, s * 0.06, s * 0.1);
          [[-0.18, 0.2], [0.18, 0.2], [-0.07, 0.25], [0.07, 0.25]].forEach(([ox, rr], i) => { c.fillStyle = i < 2 ? '#e07a1f' : '#f39a33'; c.beginPath(); c.ellipse(ox * s, 0, rr * s, s * 0.26, 0, 0, TAU); c.fill(); });
          c.fillStyle = '#5a2e0a'; c.beginPath(); c.moveTo(-s * 0.12, -s * 0.06); c.lineTo(-s * 0.05, -s * 0.06); c.lineTo(-s * 0.085, -s * 0.12); c.fill(); c.beginPath(); c.moveTo(s * 0.12, -s * 0.06); c.lineTo(s * 0.05, -s * 0.06); c.lineTo(s * 0.085, -s * 0.12); c.fill(); c.beginPath(); c.arc(0, s * 0.06, s * 0.1, 0, Math.PI); c.fill();
          if (dmg > 0.4) { c.strokeStyle = '#5a2e0a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(s * 0.15, -s * 0.2); c.lineTo(s * 0.08, -s * 0.05); c.lineTo(s * 0.16, s * 0.05); c.stroke(); } if (dmg > 0.75) { c.beginPath(); c.moveTo(-s * 0.2, s * 0.1); c.lineTo(-s * 0.1, s * 0.18); c.stroke(); }
        } else if (k === 'chili') {
          const sw = g ? clamp(1 + (0.75 - g.fuse) * 0.6, 1, 1.5) : 1, fl = g && Math.floor(g.fuse * 12) % 2; c.scale(sw, sw);
          c.fillStyle = fl ? '#ffb199' : '#e0301e'; c.beginPath(); c.moveTo(-s * 0.05, -s * 0.2); c.quadraticCurveTo(s * 0.25, -s * 0.15, s * 0.12, s * 0.12); c.quadraticCurveTo(0, s * 0.32, -s * 0.12, s * 0.22); c.quadraticCurveTo(-s * 0.16, -s * 0.05, -s * 0.05, -s * 0.2); c.fill();
          c.fillStyle = '#3a8f2c'; c.beginPath(); c.ellipse(-s * 0.04, -s * 0.22, s * 0.08, s * 0.04, -0.4, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(s * 0.04, -s * 0.06, s * 0.03, s * 0.08, 0.4, 0, TAU); c.fill();
        }
        c.restore();
      },
      snail(c, e, x, y, s) {
        const k = e.gone ? Math.max(0, 1 - e.gone * 2) : 1, wob = Math.sin(e.wob * 5) * s * 0.03; c.save(); c.translate(x, y); c.globalAlpha = k; if (e.gone) c.scale(1, 1 - e.gone);
        const big = e.type === 'boss' ? 1.5 : 1; c.scale(big, big);
        if (e.type === 'beetle') {
          c.strokeStyle = '#2a2a2a'; c.lineWidth = s * 0.04; for (let i = -1; i <= 1; i++) { const lw = Math.sin(e.wob * 12 + i) * s * 0.04; c.beginPath(); c.moveTo(-s * 0.15, i * s * 0.1); c.lineTo(-s * 0.3, i * s * 0.13 + lw); c.moveTo(s * 0.15, i * s * 0.1); c.lineTo(s * 0.3, i * s * 0.13 - lw); c.stroke(); }
          c.fillStyle = '#1d2433'; c.beginPath(); c.ellipse(0, 0, s * 0.2, s * 0.27, 0, 0, TAU); c.fill(); c.fillStyle = '#3d4a66'; c.beginPath(); c.ellipse(0, s * 0.22, s * 0.12, s * 0.08, 0, 0, TAU); c.fill();
          c.strokeStyle = 'rgba(160,190,255,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -s * 0.25); c.lineTo(0, s * 0.15); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-s * 0.08, -s * 0.1, s * 0.04, s * 0.09, 0.3, 0, TAU); c.fill();
          c.fillStyle = '#ff4d4d'; c.beginPath(); c.arc(-s * 0.05, s * 0.26, s * 0.025, 0, TAU); c.arc(s * 0.05, s * 0.26, s * 0.025, 0, TAU); c.fill();
        } else {
          const body = e.type === 'slug' ? '#e8c23a' : e.type === 'boss' ? '#b49ad8' : '#c9b48a';
          c.fillStyle = body; c.beginPath(); c.ellipse(0, s * 0.05 + wob, s * 0.13, s * (e.type === 'slug' ? 0.36 : 0.3), 0, 0, TAU); c.fill();
          c.strokeStyle = body; c.lineWidth = s * 0.035; c.lineCap = 'round'; c.beginPath(); c.moveTo(-s * 0.05, s * 0.3 + wob); c.lineTo(-s * 0.1, s * 0.44 + wob); c.moveTo(s * 0.05, s * 0.3 + wob); c.lineTo(s * 0.1, s * 0.44 + wob); c.stroke();
          c.fillStyle = '#222'; c.beginPath(); c.arc(-s * 0.1, s * 0.44 + wob, s * 0.03, 0, TAU); c.arc(s * 0.1, s * 0.44 + wob, s * 0.03, 0, TAU); c.fill();
          if (e.type !== 'slug') {
            c.fillStyle = e.type === 'boss' ? '#6b3fa0' : '#a0603a'; c.beginPath(); c.arc(0, -s * 0.08, s * 0.24, 0, TAU); c.fill();
            c.strokeStyle = e.type === 'boss' ? '#3d1f66' : '#6b3a20'; c.lineWidth = s * 0.035; c.beginPath(); for (let a = 0; a < 12; a += 0.3) { const rr = s * 0.21 * (1 - a / 13); c.lineTo(Math.cos(a) * rr, -s * 0.08 + Math.sin(a) * rr); } c.stroke();
            if (e.type === 'shell' && e.ar > 0) { c.fillStyle = '#9aa6b2'; QG.rr(c, -s * 0.2, -s * 0.32, s * 0.4, s * 0.3, s * 0.05); c.fill(); c.fillStyle = '#c6d0da'; c.fillRect(-s * 0.2, -s * 0.32, s * 0.4, s * 0.06); c.strokeStyle = '#6b7682'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -s * 0.12, s * 0.22, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
            if (e.type === 'boss') { c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-s * 0.14, -s * 0.28); c.lineTo(-s * 0.1, -s * 0.4); c.lineTo(-s * 0.03, -s * 0.31); c.lineTo(0, -s * 0.43); c.lineTo(s * 0.03, -s * 0.31); c.lineTo(s * 0.1, -s * 0.4); c.lineTo(s * 0.14, -s * 0.28); c.closePath(); c.fill(); }
          } else { c.fillStyle = 'rgba(160,120,10,.5)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc((i % 2 ? 1 : -1) * s * 0.04, -s * 0.15 + i * s * 0.11, s * 0.025, 0, TAU); c.fill(); } }
        }
        c.restore();
        if (e.slow && !e.gone) { c.globalAlpha = 0.35; c.fillStyle = '#9fe8ff'; c.beginPath(); c.arc(x, y, s * (e.type === 'boss' ? 0.4 : 0.28), 0, TAU); c.fill(); c.globalAlpha = 1; }
        if (e.hit && !e.gone) { c.globalAlpha = 0.5; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, s * 0.22, 0, TAU); c.fill(); c.globalAlpha = 1; }
        if (!e.gone && e.hp < e.max) { const bw = s * 0.5; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - bw / 2, y - s * 0.5, bw, 3); c.fillStyle = '#ff5a4a'; c.fillRect(x - bw / 2, y - s * 0.5, bw * Math.max(0, e.hp) / e.max, 3); }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, cs = this.cs, gx = this.gx, gy = this.gy, fy = this.fy, GW = cs * LN;
        c.fillStyle = '#4f9a3a'; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        // hedge
        c.fillStyle = '#2f6e2a'; c.fillRect(-this.ox, gy - 34, this.W, 34); for (let x = -this.ox; x < w + 20; x += 18) { c.fillStyle = (x / 18) % 2 ? '#3b8434' : '#2f7a2c'; c.beginPath(); c.arc(x, gy - 30, 14, 0, TAU); c.fill(); } [['#ff7ab8', 0.15], ['#ffd23f', 0.4], ['#ffffff', 0.62], ['#ff7ab8', 0.85]].forEach(([col, k]) => { c.fillStyle = col; c.beginPath(); c.arc(w * k, gy - 30, 4, 0, TAU); c.fill(); });
        // lawn
        for (let l = 0; l < LN; l++) for (let r = 0; r < RW; r++) { c.fillStyle = (l + r) % 2 ? '#79c35a' : '#6db650'; c.fillRect(gx + l * cs, gy + r * cs, cs, cs); }
        c.fillStyle = 'rgba(255,255,255,.04)'; for (let l = 0; l < LN; l += 2) c.fillRect(gx + l * cs, gy, cs, cs * RW);
        if (this.sel >= 0 && this.sel !== 99) for (let l = 0; l < LN; l++) for (let r = 0; r < RW; r++) if (!this.G[l][r]) { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1.5; c.strokeRect(gx + l * cs + 3, gy + r * cs + 3, cs - 6, cs - 6); }
        // fence + gnomes
        c.fillStyle = '#7a5230'; c.fillRect(-this.ox, fy, this.W, 30);
        for (let x = gx - 6; x < gx + GW + 6; x += 12) { c.fillStyle = '#f6f1e4'; c.beginPath(); c.moveTo(x, fy + 28); c.lineTo(x, fy + 6); c.lineTo(x + 4, fy + 1); c.lineTo(x + 8, fy + 6); c.lineTo(x + 8, fy + 28); c.fill(); } c.fillStyle = '#e4dccb'; c.fillRect(gx - 6, fy + 10, GW + 12, 4); c.fillRect(gx - 6, fy + 20, GW + 12, 4);
        const gnome = (x, y, s) => { c.fillStyle = '#3b6fd1'; QG.rr(c, x - s * 0.3, y - s * 0.1, s * 0.6, s * 0.5, 4); c.fill(); c.fillStyle = '#ffe0c2'; c.beginPath(); c.arc(x, y - s * 0.2, s * 0.2, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - s * 0.22, y - s * 0.16); c.quadraticCurveTo(x, y + s * 0.3, x + s * 0.22, y - s * 0.16); c.fill(); c.fillStyle = '#e4473b'; c.beginPath(); c.moveTo(x - s * 0.24, y - s * 0.28); c.lineTo(x + s * 0.24, y - s * 0.28); c.lineTo(x + s * 0.05, y - s * 0.75); c.closePath(); c.fill(); };
        for (let l = 0; l < LN; l++) if (this.gn[l]) gnome(this.cx(l), fy + 18, 28);
        for (const g of this.runG) gnome(this.cx(g.l), gy + g.y * cs, 30 + Math.sin(this.t * 30) * 2);
        // plants
        for (let r = 0; r < RW; r++) for (let l = 0; l < LN; l++) { const g = this.G[l][r]; if (!g) continue; g.bit = g.bit ? Math.max(0, g.bit - 0.016) : 0; this.plant(c, g.k, this.cx(l), this.cy(r), cs * 0.95, g); if (g.hp < g.max && g.k !== 'chili') { const bw = cs * 0.5; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(this.cx(l) - bw / 2, this.cy(r) + cs * 0.4, bw, 3); c.fillStyle = '#7ddf64'; c.fillRect(this.cx(l) - bw / 2, this.cy(r) + cs * 0.4, bw * g.hp / g.max, 3); } }
        // snails (ones further down drawn last)
        this.E.slice().sort((a, b) => a.y - b.y).forEach(e => { if (e.y > -1.2) this.snail(c, e, this.cx(e.l), gy + e.y * cs, cs * 0.95); });
        for (const s of this.S) { const x = this.cx(s.l), y = gy + s.y * cs; c.fillStyle = s.ice ? '#c9f6ff' : '#9be36b'; c.beginPath(); c.arc(x, y, cs * 0.08, 0, TAU); c.fill(); c.fillStyle = s.ice ? '#5ac8e0' : '#4e9a3c'; c.beginPath(); c.arc(x - cs * 0.02, y - cs * 0.02, cs * 0.035, 0, TAU); c.fill(); }
        for (const f of this.bm) { f.t += 0.016; const k = Math.min(1, f.t / 0.5); c.globalAlpha = 1 - k; c.fillStyle = '#ff9f1c'; c.beginPath(); c.arc(f.x, f.y, cs * 1.5 * (0.4 + k), 0, TAU); c.fill(); c.globalAlpha = 1; }
        this.bm = this.bm.filter(f => f.t < 0.5); QG.drawParts(c, this.fx);
        // dew drops
        for (const d of this.drops) { let x = d.x, y = d.y, s = 1; if (d.got) { const k = Math.min(1, d.got / 0.45); x = d.x + (40 - d.x) * k; y = d.y + (22 - d.y) * k; s = 1 - k * 0.5; } const r = 12 * s * (1 + Math.sin(this.t * 4 + d.x) * 0.06); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(x, y, r * 1.5, 0, TAU); c.fill(); c.fillStyle = '#5ec2ff'; c.beginPath(); c.moveTo(x, y - r * 1.3); c.quadraticCurveTo(x + r, y, x, y + r); c.quadraticCurveTo(x - r, y, x, y - r * 1.3); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.1, r * 0.22, 0, TAU); c.fill(); }
        // HUD
        QG.rr(c, 10, 6, 92, 34, 17); c.fillStyle = 'rgba(30,60,25,.55)'; c.fill(); c.fillStyle = '#5ec2ff'; c.beginPath(); c.moveTo(30, 12); c.quadraticCurveTo(39, 24, 30, 32); c.quadraticCurveTo(21, 24, 30, 12); c.fill(); QG.T(c, String(this.dew), 46, 24, FN(20), '#fff', 'left');
        QG.T(c, 'LEVEL ' + this.level, w - 12, 18, FN(15), '#fff', 'right');
        const bw = Math.min(120, w * 0.32), pg = this.N ? Math.min(1, this.spawned / this.N) : 0; QG.rr(c, w - 12 - bw, 30, bw, 9, 4.5); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill(); QG.rr(c, w - 12 - bw, 30, bw * pg, 9, 4.5); c.fillStyle = '#ffd23f'; c.fill(); c.fillStyle = '#e4473b'; c.fillRect(w - 12 - bw * (this.fin / this.N), 25, 2, 14); c.beginPath(); c.moveTo(w - 10 - bw * (this.fin / this.N), 25); c.lineTo(w - 2 - bw * (this.fin / this.N), 28); c.lineTo(w - 10 - bw * (this.fin / this.N), 31); c.fill();
        // cards
        this.cards.forEach((b, i) => {
          const shovel = i === this.cards.length - 1, P = PL[i], on = this.sel === (shovel ? 99 : i), ok = shovel || (this.dew >= P.cost && this.cds[i] <= 0);
          QG.rr(c, b.x, b.y + (on ? -6 : 0), b.w, b.h, 10); c.fillStyle = on ? '#fff6d6' : '#f3e3b5'; c.fill(); c.strokeStyle = on ? '#ffd23f' : '#8a6a3a'; c.lineWidth = on ? 3 : 1.5; c.stroke();
          const yy = b.y + (on ? -6 : 0);
          if (shovel) { c.save(); c.translate(b.x + b.w / 2, yy + b.h * 0.42); c.rotate(-0.6); c.fillStyle = '#8a6a3a'; c.fillRect(-2, -b.w * 0.3, 4, b.w * 0.4); c.fillStyle = '#9aa6b2'; c.beginPath(); c.moveTo(-b.w * 0.14, b.w * 0.08); c.lineTo(b.w * 0.14, b.w * 0.08); c.lineTo(0, b.w * 0.32); c.closePath(); c.fill(); c.restore(); QG.T(c, 'dig', b.x + b.w / 2, yy + b.h - 12, FN(12), '#5a3d1a'); }
          else { this.plant(c, P.k, b.x + b.w / 2, yy + b.h * 0.42, b.w * 0.92, null); QG.T(c, String(P.cost), b.x + b.w / 2, yy + b.h - 12, FN(13), '#5a3d1a'); if (!ok) { c.fillStyle = 'rgba(60,40,20,.45)'; QG.rr(c, b.x, yy, b.w, b.h, 10); c.fill(); } if (this.cds[i] > 0) { c.fillStyle = 'rgba(30,20,10,.45)'; c.fillRect(b.x + 2, yy + 2, b.w - 4, (b.h - 4) * this.cds[i] / P.cd); } }
        });
        if (this.bannerT > 0) { c.globalAlpha = Math.min(1, this.bannerT); QG.T(c, this.banner, w / 2 + 2, gy + cs * 3 + 2, FN(Math.min(24, w / 16)), 'rgba(0,0,0,.4)'); QG.T(c, this.banner, w / 2, gy + cs * 3, FN(Math.min(24, w / 16)), '#ffe14d'); c.globalAlpha = 1; }
        if (this.state === 'run' && this.t < 4 && !this.G.some(col => col.some(Boolean))) QG.T(c, 'tap a seed card below, then a square', w / 2, gy + cs * 4, FN(14), '#fff');
        drawFloats(c, this); flashFx(c, this);
        if (this.state === 'ready') veil(c, w, h, 'Level ' + this.level, this.how + (this.unlockMsg ? ' ' + this.unlockMsg : ''));
        else if (this.state === 'dead') veil(c, w, h, this.msg, this.won ? 'On to level ' + this.level + '. Tap to continue.' : 'Tap to try level ' + this.level + ' again.');
      }
    }, MIX);
  }
  skin('snailsiege', { bg: ['#79c35a', '#4f9a3a'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#ffffff', dim: '#e4f5d8', panel: '#f3e3b5', pfg: '#5a3d1a', line: '#8a6a3a', lw: 2, r: 14, pal: ['#e4473b', '#ffd23f', '#5ec2ff', '#5cbf45'], good: '#ffe14d', bad: '#ff5a4a', font: '"Baloo 2",Fredoka,sans-serif', fw: 800, fs: 1, mono: 'Nunito,sans-serif', mw: 700, ms: 1, veil: 'rgba(40,70,30,.72)', vfg: '#ffffff', slide: '#4f9a3a', sbgc: '#4f9a3a', sfg: '#ffffff', sdim: '#e4f5d8', stag: '#ffe14d', tsize: 30, tfw: 800, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeSiege(SKINS.snailsiege), 'Snail Siege', SKINS.snailsiege, 'Snails, slugs, bucket-head snails and beetles are crawling for your garden. Plant dewblooms, seed spitters, pumpkins and chili pops, and save the gnomes for emergencies.', '#towerdefense #garden #strategy', 16.9e9, 3.7e9, 2.6e9, 'siege'));

