  /* ----- Peg Quest: peg-board roguelike. Aim and drop an orb through the pegs; every peg it hits adds damage, gold pegs crit,
     green pegs refresh the board, red pegs explode. When the orb falls out, the knight attacks; then the monsters move or hit back. ----- */
  function makePegs(sk) {
    const KEY = 'pegquest', F = (s, w) => QG.F(s, '"Lilita One","Titan One",sans-serif', w || 400);
    const ORBS = { pebble: { n: 'PEBBLE', d: 1, c: 3, col: '#c8c8d0', e: 0.72 }, stone: { n: 'STONE', d: 2, c: 4, col: '#8a8a98', e: 0.6 }, split: { n: 'SPLITTER', d: 1, c: 3, col: '#5fd0ff', e: 0.72, split: 1 }, bouncy: { n: 'BOUNCER', d: 1, c: 2, col: '#ff8ad0', e: 0.95 }, heavy: { n: 'BOULDER', d: 3, c: 5, col: '#a07850', e: 0.45 }, heal: { n: 'SPROUT', d: 1, c: 2, col: '#6fe06f', e: 0.72, heal: 1 }, fire: { n: 'EMBER', d: 2, c: 6, col: '#ff7a3a', e: 0.7 } };
    const MON = { slime: { n: 'SLIME', hp: 18, atk: 3, col: '#6fd06f' }, bat: { n: 'BAT', hp: 12, atk: 4, col: '#8a6ac8' }, archer: { n: 'GOBLIN ARCHER', hp: 16, atk: 3, col: '#c8a050', range: 1 }, knight: { n: 'SKELETON', hp: 32, atk: 6, col: '#e8e4d8' }, boss: { n: 'OGRE KING', hp: 120, atk: 9, col: '#c86a5a', big: 1 } };
    return Object.assign({
      sk, hold: true, title: 'Peg Quest', how: 'Drag to aim, let go to drop the orb. Every peg you hit is damage. Gold pegs crit, green refresh, red explode. Beat the monsters before they reach you.', fsAspect: 0.66,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      hp: 60, max: 60, deck: [], oi: 0, mons: [], pegs: [], balls: [], phase: 'aim', aim: Math.PI / 2, dragging: false, dmg: 0, crit: false, heal: 0, battle: 0, choices: null, at: 0, fx: [], hero: { x: 0, swing: 0 }, proj: null,
      geom() { const w = this.w, h = this.h; this.sy = 70; this.sh = Math.min(170, h * 0.26); this.bx = 12; this.bw = w - 24; this.by = this.sy + this.sh + 10; this.bh = h - this.by - 14; this.U = this.bw / 300; this.lx = this.bx + this.bw / 2; this.ly = this.by + 12; },
      layout() { this.geom(); },
      reset() { this.geom(); this.hp = this.max = 60; this.deck = ['pebble', 'pebble', 'stone']; this.oi = 0; this.battle = 0; this.score = 0; this.newBattle(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      newBattle() {
        this.battle++; const b = this.battle, n = Math.min(4, 1 + Math.floor(b / 2)), pool = b < 3 ? ['slime', 'bat'] : b < 6 ? ['slime', 'bat', 'archer', 'knight'] : ['bat', 'archer', 'knight', 'knight'];
        this.mons = []; if (b % 5 === 0) this.mons.push(this.mkMon('boss', 3)); else for (let i = 0; i < n; i++) this.mons.push(this.mkMon(pick(pool), 2 + i));
        this.makePegs(); this.phase = 'aim'; this.balls = []; this.choices = null;
      },
      mkMon(k, slot) { const D = MON[k], sc = 1 + (this.battle - 1) * 0.16; return { k, hp: Math.round(D.hp * sc), max: Math.round(D.hp * sc), atk: Math.round(D.atk * (1 + (this.battle - 1) * 0.08)), slot, hit: 0, bob: Math.random() * 6 }; },
      makePegs() {
        this.pegs = []; const U = this.U, rows = Math.max(6, Math.floor((this.bh - 70 * U) / (28 * U))), cols = 9;
        for (let r = 0; r < rows; r++) for (let k = 0; k < cols - (r % 2); k++) { if (Math.random() < 0.12) continue; const x = this.bx + this.bw * (k + 0.5 + (r % 2) * 0.5) / cols, y = this.by + 60 * U + r * 28 * U; this.pegs.push({ x, y, t: 'n', hit: 0 }); }
        const set = (t, n) => { for (let i = 0; i < n; i++) { const p = pick(this.pegs.filter(q => q.t === 'n')); if (p) p.t = t; } };
        set('c', 2); set('r', 1); set('b', 2);
      },
      orb() { return ORBS[this.deck[this.oi % this.deck.length]]; },
      fire() {
        if (this.phase !== 'aim') return; const O = this.orb(), sp = 520 * this.U; this.balls = [{ x: this.lx, y: this.ly, vx: Math.cos(this.aim) * sp, vy: Math.sin(this.aim) * sp, O, split: !!O.split, t: 0 }];
        this.dmg = 0; this.crit = false; this.heal = 0; this.phase = 'fly'; sfx(420, 0.06, 0.04, 'triangle');
      },
      hitPeg(p, ball) {
        if (p.hit) { p.hit++; return; } p.hit = 1; const O = ball.O; this.dmg += O.d; if (O.heal) this.heal += 1;
        if (p.t === 'c') { this.crit = true; sfx(1100, 0.08, 0.04, 'square'); } else if (p.t === 'r') { this.pegs.forEach(q => { if (q.hit && q !== p) q.hit = 0; }); this.floats.push({ t: 'REFRESH', x: p.x, y: p.y - 10, age: 0, c: 'good' }); sfx(700, 0.1, 0.04, 'sine'); }
        else if (p.t === 'b') { this.dmg += 3; QG.parts(this.fx, p.x, p.y, 16, ['#ff5a3a', '#ffd23f', '#fff'], 160, 0.4); this.shake = 0.3; sfx(120, 0.15, 0.05, 'sawtooth'); this.pegs.forEach(q => { if (!q.hit && Math.hypot(q.x - p.x, q.y - p.y) < 50 * this.U) { q.hit = 1; this.dmg += O.d; } }); }
        else sfx(500 + Math.min(this.dmg, 40) * 18, 0.03, 0.025, 'triangle');
        if (ball.split) { ball.split = false; this.balls.push({ x: ball.x, y: ball.y, vx: -ball.vx * 0.9, vy: ball.vy, O, split: false, t: 0 }); }
      },
      bind(cv) {
        const aimTo = p => { const a = Math.atan2(p[1] - this.ly, p[0] - this.lx); this.aim = clamp(a, 0.12, Math.PI - 0.12); };
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; if (this.state !== 'run') return; const p = ptrPos(cv, e);
          if (this.phase === 'pick' && this.choices) { this.choices.forEach((ch, i) => { const b = this.chRect(i); if (QG.hit(b, p)) { if (ch === 'heal') this.hp = Math.min(this.max, this.hp + 20); else if (ch === 'max') { this.max += 10; this.hp += 10; } else this.deck.push(ch); this.newBattle(); sfx(880, 0.1, 0.04, 'square'); } }); return; }
          if (this.phase === 'aim') { this.dragging = true; aimTo(p); try { cv.setPointerCapture(e.pointerId); } catch (_) {} }
        });
        cv.addEventListener('pointermove', e => { if (this.dragging) aimTo(ptrPos(cv, e)); });
        cv.addEventListener('pointerup', () => { if (this.dragging) { this.dragging = false; this.fire(); } });
        cv.addEventListener('pointercancel', () => { this.dragging = false; });
      },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'ArrowLeft') { this.aim = clamp(this.aim + 0.04, 0.12, Math.PI - 0.12); return true; } if (e.code === 'ArrowRight') { this.aim = clamp(this.aim - 0.04, 0.12, Math.PI - 0.12); return true; } if (e.code === 'Space' || e.code === 'Enter') { if (!this.kick()) this.fire(); return true; } return false; },
      chRect(i) { const w = Math.min(96, (this.w - 40) / 3); return { x: this.w / 2 - w * 1.5 - 8 + i * (w + 8), y: this.by + this.bh * 0.3, w, h: 120 }; },
      tick(dt) {
        this.decay(dt); QG.stepParts(this.fx, dt, 200); this.mons.forEach(m => { m.hit = Math.max(0, m.hit - dt); m.bob += dt; }); this.hero.swing = Math.max(0, this.hero.swing - dt);
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.phase === 'fly') {
          const g = 620 * this.U, pr = 6 * this.U, br = 6 * this.U, steps = 4, d = dt / steps;
          for (let s = 0; s < steps; s++) for (const b of this.balls) {
            if (b.out) continue; b.t += d; b.vy += g * d; b.x += b.vx * d; b.y += b.vy * d;
            if (b.x < this.bx + br) { b.x = this.bx + br; b.vx = Math.abs(b.vx) * 0.9; } if (b.x > this.bx + this.bw - br) { b.x = this.bx + this.bw - br; b.vx = -Math.abs(b.vx) * 0.9; }
            for (const p of this.pegs) { if (p.hit > 3) continue; const dx = b.x - p.x, dy = b.y - p.y, dd = Math.hypot(dx, dy); if (dd < pr + br && dd > 0) { const nx = dx / dd, ny = dy / dd, vn = b.vx * nx + b.vy * ny; b.x = p.x + nx * (pr + br); b.y = p.y + ny * (pr + br); if (vn < 0) { b.vx -= (1 + b.O.e) * vn * nx; b.vy -= (1 + b.O.e) * vn * ny; } this.hitPeg(p, b); } }
            if (b.y > this.by + this.bh + 10 || b.t > 12) b.out = true;
          }
          if (this.balls.every(b => b.out)) { this.phase = 'attack'; this.at = 0; this.pegs = this.pegs.filter(p => !p.hit); this.hero.swing = 0.35; const tg = this.mons.slice().sort((a, b) => a.slot - b.slot)[0]; const O = this.balls[0].O, tot = this.crit ? Math.round(this.dmg * O.c / O.d) : this.dmg; if (this.heal) { this.hp = Math.min(this.max, this.hp + this.heal); this.floats.push({ t: '+' + this.heal + ' HP', x: this.w * 0.18, y: this.sy + this.sh * 0.4, age: 0, c: 'good' }); }
            if (tg && tot > 0) { tg.hp -= tot; tg.hit = 0.4; this.proj = { t: 0, tx: this.monX(tg), crit: this.crit }; this.floats.push({ t: (this.crit ? 'CRIT ' : '') + tot, x: this.monX(tg), y: this.sy + this.sh * 0.35, age: 0, c: this.crit ? 'bad' : 'good' }); sfx(this.crit ? 300 : 220, 0.15, 0.06, 'sawtooth'); this.shake = this.crit ? 0.4 : 0.15; }
            if (this.pegs.filter(p => p.t !== 'r').length < 12) this.makePegs(); }
        } else if (this.phase === 'attack') {
          this.at += dt; if (this.proj) { this.proj.t += dt * 3; if (this.proj.t >= 1) this.proj = null; }
          if (this.at > 0.6 && !this.atkDone) { this.atkDone = true; const dead = this.mons.filter(m => m.hp <= 0); dead.forEach(m => { this.score += m.k === 'boss' ? 5 : 1; QG.parts(this.fx, this.monX(m), this.sy + this.sh * 0.6, 14, [MON[m.k].col, '#fff'], 140, 0.5); }); this.mons = this.mons.filter(m => m.hp > 0);
            if (!this.mons.length) { this.phase = 'pick'; const pool = Object.keys(ORBS).filter(k => k !== 'pebble'); this.choices = shuf(pool).slice(0, 2).concat([Math.random() < 0.5 ? 'heal' : 'max']); this.atkDone = false; JING('win'); this.best = Math.max(this.best, this.score); return; }
            let hurt = 0; this.mons.sort((a, b) => a.slot - b.slot).forEach((m, i) => { const D = MON[m.k]; if (m.slot <= 0 || (D.range && i === 0) || (D.range && m.slot <= 2)) { hurt += m.atk; m.hit = 0.2; } else { const tgt = Math.max(0, m.slot - 1); if (!this.mons.some(o => o !== m && o.slot === tgt)) m.slot = tgt; } });
            if (hurt) { this.hp -= hurt; this.flash = 0.4; this.shake = 0.3; this.floats.push({ t: '-' + hurt, x: this.w * 0.18, y: this.sy + this.sh * 0.35, age: 0, c: 'bad' }); sfx(140, 0.2, 0.06, 'square'); buzz(30); }
          }
          if (this.at > 1.2) { this.atkDone = false; if (this.hp <= 0) { this.hp = 0; QG.over(this, KEY); this.msg = 'The monsters got you.'; return; } this.oi++; this.phase = 'aim'; }
        }
      },
      monX(m) { return this.w * 0.34 + m.slot * this.w * 0.15; },
      drawMon(c, m) {
        const D = MON[m.k], x = this.monX(m), gy = this.sy + this.sh - 14, s = (D.big ? 1.7 : 1) * Math.min(1.2, this.w / 360), bob = Math.sin(m.bob * 3) * 2, fl = m.hit > 0 && Math.floor(m.hit * 20) % 2;
        c.save(); c.translate(x, gy); c.scale(s, s); if (fl) c.globalAlpha = 0.5;
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, 14, 4, 0, 0, TAU); c.fill();
        if (m.k === 'slime') { c.fillStyle = D.col; c.beginPath(); c.ellipse(0, -10 + bob * 0.3, 15, 12 - bob * 0.3, 0, Math.PI, 0); c.lineTo(15, 0); c.lineTo(-15, 0); c.fill(); c.fillStyle = '#fff'; c.fillRect(-6, -14, 4, 4); c.fillRect(3, -14, 4, 4); c.fillStyle = '#1a3a1a'; c.fillRect(-6, -13, 2, 2); c.fillRect(3, -13, 2, 2); }
        else if (m.k === 'bat') { const y = -28 + bob * 2; c.fillStyle = D.col; c.beginPath(); c.ellipse(0, y, 7, 8, 0, 0, TAU); c.fill(); const f = Math.sin(m.bob * 14) * 4; c.beginPath(); c.moveTo(-5, y); c.lineTo(-20, y - 6 + f); c.lineTo(-14, y + 4); c.closePath(); c.moveTo(5, y); c.lineTo(20, y - 6 + f); c.lineTo(14, y + 4); c.closePath(); c.fill(); c.fillStyle = '#ffd23f'; c.fillRect(-4, y - 3, 2, 2); c.fillRect(2, y - 3, 2, 2); }
        else if (m.k === 'archer') { c.fillStyle = '#5a8a3a'; c.beginPath(); c.arc(0, -22, 8, 0, TAU); c.fill(); c.fillStyle = D.col; c.fillRect(-7, -15, 14, 14); c.fillStyle = '#ff4040'; c.fillRect(-4, -24, 2, 2); c.fillRect(2, -24, 2, 2); c.strokeStyle = '#7a5030'; c.lineWidth = 2; c.beginPath(); c.arc(-10, -12, 9, -1.2, 1.2); c.stroke(); }
        else if (m.k === 'knight') { c.fillStyle = D.col; c.beginPath(); c.arc(0, -26, 8, 0, TAU); c.fill(); c.fillStyle = '#1a1a1a'; c.fillRect(-4, -28, 3, 3); c.fillRect(2, -28, 3, 3); c.fillStyle = D.col; c.fillRect(-2, -18, 4, 14); for (let k = 0; k < 3; k++) c.fillRect(-7, -16 + k * 4, 14, 2); c.fillRect(-5, -4, 2, 4); c.fillRect(3, -4, 2, 4); c.fillStyle = '#9aa0b0'; c.fillRect(8, -26, 2, 18); }
        else { c.fillStyle = D.col; c.beginPath(); c.ellipse(0, -22, 18, 20, 0, 0, TAU); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-10, -40); c.lineTo(-6, -48); c.lineTo(-2, -41); c.lineTo(2, -49); c.lineTo(6, -41); c.lineTo(10, -48); c.lineTo(12, -38); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(-8, -28, 5, 5); c.fillRect(3, -28, 5, 5); c.fillStyle = '#2a1010'; c.fillRect(-6, -27, 3, 3); c.fillRect(4, -27, 3, 3); c.fillStyle = '#fff'; c.fillRect(-7, -14, 3, 4); c.fillRect(4, -14, 3, 4); }
        c.restore();
        const bw = D.big ? 56 : 34; c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x - bw / 2, gy + 6, bw, 5); c.fillStyle = '#ff5a5a'; c.fillRect(x - bw / 2, gy + 6, bw * Math.max(0, m.hp) / m.max, 5); QG.T(c, String(Math.max(0, m.hp)), x + bw / 2 + 3, gy + 9, F(10), '#fff', 'left');
        if (m.slot <= 0 || MON[m.k].range) { c.fillStyle = '#ff5a5a'; QG.T(c, '!', x, gy - (D.big ? 90 : 52), F(14), '#ff5a5a'); }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sy = this.sy, sh = this.sh;
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        let g = c.createLinearGradient(0, sy, 0, sy + sh); g.addColorStop(0, '#8fd0f0'); g.addColorStop(1, '#d8f0c0'); c.fillStyle = g; c.fillRect(-this.ox, sy, this.W, sh);
        c.fillStyle = '#4a9a4a'; for (let k = 0; k < 7; k++) { const x = (k / 6) * w; c.beginPath(); c.arc(x, sy + sh * 0.62, 30, Math.PI, 0); c.fill(); }
        c.fillStyle = '#6ab84a'; c.fillRect(-this.ox, sy + sh - 14, this.W, 14); c.fillStyle = '#8a6a40'; c.fillRect(-this.ox, sy + sh, this.W, 6);
        const hx = w * 0.16, hy = sy + sh - 14, sw = this.hero.swing; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(hx, hy, 14, 4, 0, 0, TAU); c.fill();
        c.fillStyle = '#4a6ac8'; c.fillRect(hx - 8, hy - 20, 16, 16); c.fillStyle = '#c8ccd8'; c.beginPath(); c.arc(hx, hy - 27, 9, 0, TAU); c.fill(); c.fillStyle = '#1a1a2a'; c.fillRect(hx - 1, hy - 30, 7, 2); c.fillStyle = '#ff5a5a'; c.fillRect(hx - 2, hy - 38, 4, 4);
        c.save(); c.translate(hx + 8, hy - 14); c.rotate(-1 + (sw > 0 ? 2.2 * (1 - sw / 0.35) : 0)); c.fillStyle = '#e8e8f0'; c.fillRect(0, -2, 18, 4); c.fillStyle = '#8a6a30'; c.fillRect(-4, -3, 5, 6); c.restore();
        c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(hx - 24, hy + 6, 48, 6); c.fillStyle = '#5ae06a'; c.fillRect(hx - 24, hy + 6, 48 * Math.max(0, this.hp) / this.max, 6); QG.T(c, this.hp + '/' + this.max, hx + 28, hy + 9.5, F(11), '#fff', 'left');
        this.mons.forEach(m => this.drawMon(c, m));
        if (this.proj) { const t = this.proj.t, x = hx + (this.proj.tx - hx) * t, y = hy - 20 - Math.sin(t * Math.PI) * 30; c.fillStyle = this.proj.crit ? '#ffd23f' : '#fff'; c.beginPath(); c.arc(x, y, this.proj.crit ? 7 : 5, 0, TAU); c.fill(); }
        g = c.createLinearGradient(0, this.by, 0, this.by + this.bh); g.addColorStop(0, '#1e1a3a'); g.addColorStop(1, '#2a1a4a'); c.fillStyle = g; QG.rr(c, this.bx - 4, this.by - 4, this.bw + 8, this.bh + 8, 12); c.fill();
        const U = this.U, pr = 6 * U;
        for (const p of this.pegs) { const col = p.t === 'c' ? '#ffd23f' : p.t === 'r' ? '#5ae06a' : p.t === 'b' ? '#ff5a3a' : '#7ab0ff'; c.globalAlpha = p.hit ? 0.95 : 1; c.fillStyle = p.hit ? '#ffffff' : col; c.beginPath(); c.arc(p.x, p.y, pr * (p.hit ? 1.15 : 1), 0, TAU); c.fill(); if (!p.hit) { c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(p.x - pr * 0.3, p.y - pr * 0.3, pr * 0.35, 0, TAU); c.fill(); } }
        c.globalAlpha = 1;
        c.fillStyle = '#8a7ac8'; c.beginPath(); c.arc(this.lx, this.ly - 4, 12 * U + 4, 0, Math.PI); c.fill();
        if (this.phase === 'aim' && this.state === 'run') { const O = this.orb(); let x = this.lx, y = this.ly, vx = Math.cos(this.aim) * 520 * U, vy = Math.sin(this.aim) * 520 * U; c.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 26; k++) { for (let j = 0; j < 3; j++) { vy += 620 * U * 0.012; x += vx * 0.012; y += vy * 0.012; } if (x < this.bx || x > this.bx + this.bw || this.pegs.some(p => Math.hypot(p.x - x, p.y - y) < pr * 2)) break; c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); } c.fillStyle = O.col; c.beginPath(); c.arc(this.lx, this.ly, 6 * U, 0, TAU); c.fill(); }
        for (const b of this.balls) if (!b.out) { c.fillStyle = b.O.col; c.beginPath(); c.arc(b.x, b.y, 6 * U, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(b.x - 2 * U, b.y - 2 * U, 2 * U, 0, TAU); c.fill(); }
        if (this.phase === 'fly' || this.phase === 'attack') QG.T(c, (this.crit ? 'CRIT! ' : '') + this.dmg + ' DMG', this.lx, this.by + 34 * U, F(18), this.crit ? '#ffd23f' : '#fff');
        QG.drawParts(c, this.fx); c.restore();
        QG.T(c, 'BATTLE ' + this.battle, 16, 30, F(18), '#ffd23f', 'left'); const nx = ORBS[this.deck[(this.oi + 1) % this.deck.length]]; QG.T(c, 'ORB: ' + this.orb().n + '   NEXT: ' + nx.n, w - 14, 30, F(11), '#d8d0ff', 'right'); QG.T(c, 'BAG ' + this.deck.length, w - 14, 48, F(11), '#a8a0d0', 'right');
        if (this.phase === 'pick' && this.choices) { c.fillStyle = 'rgba(20,14,40,.85)'; c.fillRect(-this.ox, this.by - 6, this.W, this.bh + 12); QG.T(c, 'VICTORY! PICK A REWARD', w / 2, this.by + this.bh * 0.3 - 26, F(18), '#ffd23f');
          this.choices.forEach((ch, i) => { const b = this.chRect(i), O = ORBS[ch]; c.fillStyle = '#3a2a6a'; QG.rr(c, b.x, b.y, b.w, b.h, 12); c.fill(); c.strokeStyle = '#8a7ac8'; c.lineWidth = 2; c.stroke(); if (O) { c.fillStyle = O.col; c.beginPath(); c.arc(b.x + b.w / 2, b.y + 34, 16, 0, TAU); c.fill(); QG.T(c, O.n, b.x + b.w / 2, b.y + 66, F(12), '#fff'); QG.T(c, O.d + ' / CRIT ' + O.c, b.x + b.w / 2, b.y + 84, F(10), '#d8d0ff'); QG.T(c, O.split ? 'SPLITS' : O.heal ? 'HEALS' : O.e > 0.9 ? 'BOUNCY' : O.e < 0.5 ? 'HEAVY' : '', b.x + b.w / 2, b.y + 100, F(10), '#ffd23f'); } else { QG.T(c, ch === 'heal' ? '+20' : '+10', b.x + b.w / 2, b.y + 40, F(24), '#5ae06a'); QG.T(c, ch === 'heal' ? 'HEAL' : 'MAX HP', b.x + b.w / 2, b.y + 72, F(12), '#fff'); } }); }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('pegquest', { bg: ['#2a1a4a', '#140c28'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#ffffff', dim: '#d8d0ff', panel: '#3a2a6a', pfg: '#ffffff', dark: true, line: '#8a7ac8', lw: 0, r: 14, pal: ['#7ab0ff', '#ffd23f', '#5ae06a', '#ff5a3a'], good: '#5ae06a', bad: '#ff5a5a', font: '"Lilita One","Titan One",sans-serif', fw: 400, fs: 1, mono: 'Nunito,sans-serif', mw: 700, ms: 1, veil: 'rgba(20,12,40,.78)', vfg: '#ffffff', slide: '#140c28', sbgc: '#140c28', sfg: '#ffffff', sdim: '#d8d0ff', stag: '#ffd23f', tsize: 30, tfw: 400, tls: '.01em', frame: '' });
  NEW_SLIDES.push(mk(makePegs(SKINS.pegquest), 'Peg Quest', SKINS.pegquest, 'A tiny knight, a bag of orbs and a board full of pegs. Every bounce is damage. Crit on gold, refresh on green, blow up the red ones, and pick a new orb after every battle.', '#roguelike #pegs #puzzle', 12.9e9, 2.8e9, 2.1e9, 'pegs'));

