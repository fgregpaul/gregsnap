  /* ===== New games batch (Nov 16 2026): Blast Grid, Light Trails, City Shield, Tank Maze, Transit Lines, Sled Line, Skeet Shot ===== */
  /* ===== Blast Grid: bomb-maze brawl vs 3 bots (inspired by classic bomb-maze party games; original critters and art) ===== */
  function makeBlastGrid(sk) {
    const KEY = 'blastgrid', C = 13, R = 11, FUSE = 2.4, FL = 0.55;
    const PL = [
      { n: 'YOU', b: '#f6f2e6', d: '#bdb49e', leaf: '#3fbf5a' },
      { n: 'RUBY', b: '#ff5d73', d: '#c23a52', leaf: '#ffd23f' },
      { n: 'MOSS', b: '#86d65e', d: '#479a3a', leaf: '#2c6a24' },
      { n: 'SKY', b: '#58c6ff', d: '#2a86c4', leaf: '#ff8a3d' }];
    const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const F = (s, wt) => QG.F(s, '"Bungee","Lilita One","Arial Black",sans-serif', wt || 400);
    const coarse = (() => { try { return matchMedia('(pointer:coarse)').matches; } catch (_) { return false; } })();
    return Object.assign({
      sk, hold: true, title: 'Blast Grid', how: 'Drag to walk, tap BOMB (or arrows + Space). Blow up crates for power-ups. Last one standing wins the round. 3 hearts.',
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      map: null, hid: null, pw: null, fl: null, bombs: [], ents: [], fx: [], hearts: 3, rnd: 1, rt: 0, cd: 0, sdT: 0, sdI: 0, spiral: null, banner: null, endT: -1, keys: [], stick: null, tch: coarse,
      layout() {
        const ctl = this.tch ? 130 : 0;
        this.ts = Math.max(12, Math.floor(Math.min(this.w / C, (this.h - 70 - ctl) / R)));
        this.gx = Math.round((this.w - this.ts * C) / 2);
        this.gy = 62 + Math.max(0, Math.round((this.h - 70 - ctl - this.ts * R) * 0.15));
        this.bb = { x: this.w - 66, y: this.h - 70, r: 44 };
      },
      reset() { this.hearts = 3; this.score = 0; this.rnd = 1; this.floats = []; this.newRound(); },
      enter() { if (this.state !== 'run') { this.reset(); this.state = 'ready'; } },
      newRound() {
        const m = this.map = new Uint8Array(C * R); this.hid = new Uint8Array(C * R); this.pw = new Uint8Array(C * R); this.fl = new Float32Array(C * R);
        for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
          const i = y * C + x;
          if (x === 0 || y === 0 || x === C - 1 || y === R - 1 || (x % 2 === 0 && y % 2 === 0)) m[i] = 1;
          else if (Math.random() < 0.74) { m[i] = 2; if (Math.random() < 0.3) this.hid[i] = 1 + Math.floor(Math.random() * 3); }
        }
        const sp = [[1, R - 2], [C - 2, 1], [1, 1], [C - 2, R - 2]];
        sp.forEach(([x, y]) => { for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = (y + b) * C + x + a; if (m[i] === 2) { m[i] = 0; this.hid[i] = 0; } } });
        const lvl = this.score;
        this.ents = PL.map((p, k) => ({ k, p, x: sp[k][0], y: sp[k][1], mv: null, alive: true, bombs: 1, range: 2, spd: 3.7, face: 2, bot: k > 0, think: rand(0.2, 0.5), walk: 0, want: -1, dieT: 0, agg: Math.min(0.92, 0.5 + lvl * 0.07), react: Math.max(0.05, 0.22 - lvl * 0.025) }));
        this.bombs = []; this.fx = []; this.rt = 0; this.cd = 1.3; this.sdT = 0; this.sdI = 0; this.endT = -1;
        this.banner = { t: 'ROUND ' + this.rnd, s: 'GO!', life: 1.3 };
        if (!this.spiral) { const o = []; let x0 = 1, y0 = 1, x1 = C - 2, y1 = R - 2; while (x0 <= x1 && y0 <= y1) { for (let x = x0; x <= x1; x++) o.push([x, y0]); for (let y = y0 + 1; y <= y1; y++) o.push([x1, y]); if (y1 > y0) for (let x = x1 - 1; x >= x0; x--) o.push([x, y1]); if (x1 > x0) for (let y = y1 - 1; y > y0; y--) o.push([x0, y]); x0++; y0++; x1--; y1--; } this.spiral = o; }
      },
      bombAt(x, y) { return this.bombs.find(b => !b.done && b.x === x && b.y === y); },
      free(x, y) { return x >= 0 && y >= 0 && x < C && y < R && this.map[y * C + x] === 0 && !this.bombAt(x, y); },
      used(e) { let n = 0; for (const b of this.bombs) if (!b.done && b.own === e.k) n++; return n; },
      drop(e) {
        if (!e.alive || this.cd > 0) return false;
        const x = Math.round(e.x), y = Math.round(e.y);
        if (this.bombAt(x, y) || this.used(e) >= e.bombs || this.map[y * C + x] !== 0) return false;
        this.bombs.push({ x, y, t: FUSE, r: e.range, own: e.k, done: false, age: 0 });
        if (!e.bot) sfx(260, 0.05, 0.05, 'square'); return true;
      },
      blastTiles(b, m) {
        m = m || this.map; const out = [[b.x, b.y]];
        for (const [dx, dy] of D4) for (let s = 1; s <= b.r; s++) { const x = b.x + dx * s, y = b.y + dy * s, v = m[y * C + x]; if (v === 1) break; out.push([x, y]); if (v === 2) break; }
        return out;
      },
      boom(b) {
        b.done = true; const fresh = new Set();
        const tiles = [[b.x, b.y]];
        for (const [dx, dy] of D4) for (let s = 1; s <= b.r; s++) {
          const x = b.x + dx * s, y = b.y + dy * s, i = y * C + x;
          if (this.map[i] === 1) break;
          tiles.push([x, y]);
          if (this.map[i] === 2) {
            this.map[i] = 0; if (this.hid[i]) { this.pw[i] = this.hid[i]; this.hid[i] = 0; fresh.add(i); }
            for (let k = 0; k < 7; k++) this.fx.push({ x: x + 0.5, y: y + 0.5, vx: rand(-3, 3), vy: rand(-5, -1), t: 0, life: rand(0.4, 0.8), c: pick(['#c98a4b', '#8a5528', '#e8b77a']), s: rand(0.08, 0.16) });
            break;
          }
          const ob = this.bombAt(x, y); if (ob) ob.t = Math.min(ob.t, 0.07);
        }
        for (const [x, y] of tiles) { const i = y * C + x; this.fl[i] = FL; if (this.pw[i] && !fresh.has(i)) this.pw[i] = 0; }
        this.shake = Math.min(1, this.shake + 0.35); sfx(70 + Math.random() * 30, 0.32, 0.09, 'sawtooth'); try { NOISE(0.35, 0.12, 900, 'lowpass'); } catch (_) {}
        buzz(15);
      },
      danger(extra) {
        const d = new Float32Array(C * R).fill(99);
        const bs = this.bombs.filter(b => !b.done).map(b => ({ x: b.x, y: b.y, r: b.r, t: b.t }));
        if (extra) bs.push(extra);
        for (let pass = 0; pass < 3; pass++) for (const b of bs) for (const [x, y] of this.blastTiles(b)) { const o = bs.find(q => q.x === x && q.y === y); if (o && o.t > b.t) o.t = b.t; }
        for (const b of bs) for (const [x, y] of this.blastTiles(b)) { const i = y * C + x; if (b.t < d[i]) d[i] = b.t; }
        for (let i = 0; i < C * R; i++) if (this.fl[i] > 0.05) d[i] = 0;
        return d;
      },
      bfs(sx, sy, ok) {
        const N = C * R, dist = new Int16Array(N).fill(-1), first = new Int8Array(N).fill(-1), q = [sy * C + sx]; dist[q[0]] = 0;
        for (let qi = 0; qi < q.length; qi++) {
          const i = q[qi], x = i % C, y = (i / C) | 0;
          for (let k = 0; k < 4; k++) { const nx = x + D4[k][0], ny = y + D4[k][1], j = ny * C + nx; if (dist[j] >= 0 || !ok(nx, ny, j, dist[i] + 1)) continue; dist[j] = dist[i] + 1; first[j] = first[i] < 0 ? k : first[i]; q.push(j); }
        }
        return { dist, first, q };
      },
      lineHit(x, y, r, tx, ty) {
        if (x !== tx && y !== ty) return false; const dx = Math.sign(tx - x), dy = Math.sign(ty - y), n = Math.abs(tx - x) + Math.abs(ty - y);
        if (n > r) return false;
        for (let s = 1; s < n; s++) if (this.map[(y + dy * s) * C + x + dx * s]) return false;
        return true;
      },
      botThink(e) {
        const x = Math.round(e.x), y = Math.round(e.y), me = y * C + x, D = this.danger(), tpt = 1 / e.spd;
        const pass = (D0) => (nx, ny, j, st) => this.free(nx, ny) && (D0[j] >= 99 || D0[j] - st * tpt > tpt + 0.18);
        e.want = -1;
        if (D[me] < 99) {
          const r = this.bfs(x, y, pass(D)); let best = -1, bd = 1e9, bt = -1, bj = -1;
          for (const j of r.q) { if (j === me) continue; if (D[j] >= 99 && r.dist[j] < bd) { bd = r.dist[j]; best = j; } if (D[j] > bt) { bt = D[j]; bj = j; } }
          const tgt = best >= 0 ? best : bj; if (tgt >= 0) e.want = r.first[tgt];
          return;
        }
        const foes = this.ents.filter(o => o !== e && o.alive);
        const crateNear = D4.some(([dx, dy]) => this.map[(y + dy) * C + x + dx] === 2);
        const foeLine = foes.some(o => this.lineHit(x, y, e.range, Math.round(o.x), Math.round(o.y)));
        if ((crateNear || foeLine) && this.used(e) < e.bombs && Math.random() < (foeLine ? e.agg : 0.85)) {
          const D2 = this.danger({ x, y, r: e.range, t: FUSE });
          const r = this.bfs(x, y, pass(D2));
          if (r.q.some(j => D2[j] >= 99 && r.dist[j] * tpt < FUSE - 0.45)) { this.drop(e); e.think = 0; return; }
        }
        const safe = (nx, ny, j) => this.free(nx, ny) && D[j] >= 99;
        const r = this.bfs(x, y, safe); let best = -1, bs = -1e9;
        for (const j of r.q) {
          const jx = j % C, jy = (j / C) | 0, dd = r.dist[j]; let s = -1e9;
          if (this.pw[j]) s = 40 - dd * 2;
          if (D4.some(([dx, dy]) => this.map[(jy + dy) * C + jx + dx] === 2)) s = Math.max(s, 12 - dd * 1.5);
          if (foes.some(o => this.lineHit(jx, jy, e.range, Math.round(o.x), Math.round(o.y)))) s = Math.max(s, 8 + e.agg * 14 - dd * 1.6);
          s += Math.random() * 3;
          if (s > bs) { bs = s; best = j; }
        }
        if (best >= 0 && best !== me) e.want = r.first[best];
        else if (best < 0 || bs < -1e8) { const ok = [0, 1, 2, 3].filter(k => safe(x + D4[k][0], y + D4[k][1], (y + D4[k][1]) * C + x + D4[k][0])); if (ok.length) e.want = pick(ok); }
        e.think = e.want < 0 ? e.react + 0.15 : 0;
      },
      stepEnt(e, dt) {
        let sp = e.spd * dt;
        if (e.mv && e.want >= 0) {
          const cdx = Math.sign(e.mv[0] - e.x), cdy = Math.sign(e.mv[1] - e.y), [dx, dy] = D4[e.want];
          if ((dx || dy) && dx === -cdx && dy === -cdy) { e.mv = [e.mv[0] - cdx, e.mv[1] - cdy]; e.face = e.want; }
        }
        for (let it = 0; it < 2 && sp > 0; it++) {
          if (!e.mv && e.want >= 0) { const [dx, dy] = D4[e.want], nx = Math.round(e.x) + dx, ny = Math.round(e.y) + dy; e.face = e.want; if (this.free(nx, ny)) e.mv = [nx, ny]; if (e.bot) e.want = -1; }
          if (!e.mv) break;
          const dx = e.mv[0] - e.x, dy = e.mv[1] - e.y, L = Math.abs(dx) + Math.abs(dy);
          if (L <= sp) { e.x = e.mv[0]; e.y = e.mv[1]; e.mv = null; sp -= L; if (e.bot) break; }
          else { e.x += Math.sign(dx) * Math.min(sp, Math.abs(dx)); e.y += Math.sign(dy) * Math.min(sp, Math.abs(dy)); sp = 0; }
          e.walk += dt;
        }
        const i = Math.round(e.y) * C + Math.round(e.x);
        if (this.pw[i]) {
          const k = this.pw[i]; this.pw[i] = 0;
          if (k === 1) e.bombs = Math.min(8, e.bombs + 1); else if (k === 2) e.range = Math.min(9, e.range + 1); else e.spd = Math.min(6.2, e.spd + 0.45);
          if (!e.bot) { sfx(880, 0.06, 0.05, 'triangle'); setTimeout(() => sfx(1320, 0.08, 0.05, 'triangle'), 60); this.floats.push({ t: ['', '+BOMB', '+FIRE', '+SPEED'][k], x: this.gx + (e.x + 0.5) * this.ts, y: this.gy + e.y * this.ts, age: 0, c: 'good' }); }
        }
      },
      kill(e) { if (!e.alive) return; e.alive = false; e.dieT = 0; sfx(e.bot ? 500 : 180, 0.3, 0.06, 'square'); if (!e.bot) { this.flash = 0.5; buzz(80); } },
      playerWant() {
        if (this.stick && this.stick.on) { const dx = this.stick.x - this.stick.cx, dy = this.stick.y - this.stick.cy; if (Math.hypot(dx, dy) > 12) return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0); }
        return this.keys.length ? this.keys[this.keys.length - 1] : -1;
      },
      bind(cv) {
        const pos = e => ptrPos(cv, e);
        cv.addEventListener('pointerdown', e => {
          if (e.pointerType === 'touch' && !this.tch) { this.tch = true; this.layout(); }
          if (this.kick()) return;
          if (this.state !== 'run') return;
          const p = pos(e), B = this.bb;
          if (this.tch && Math.hypot(p[0] - B.x, p[1] - B.y) < B.r * 1.25) { this.drop(this.ents[0]); return; }
          if (!this.tch) { this.drop(this.ents[0]); return; }
          this.stick = { id: e.pointerId, on: true, cx: p[0], cy: p[1], x: p[0], y: p[1] };
        });
        cv.addEventListener('pointermove', e => { const s = this.stick; if (s && s.id === e.pointerId) { const p = pos(e); s.x = p[0]; s.y = p[1]; const dx = p[0] - s.cx, dy = p[1] - s.cy, L = Math.hypot(dx, dy); if (L > 50) { s.cx = p[0] - dx / L * 50; s.cy = p[1] - dy / L * 50; } } });
        const up = e => { if (this.stick && this.stick.id === e.pointerId) this.stick = null; };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      key(e) {
        const dn = e.type === 'keydown', M = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 }[e.code];
        if (M !== undefined) { this.keys = this.keys.filter(k => k !== M); if (dn) { this.keys.push(M); if (this.state !== 'run') this.kick(); } return true; }
        if (e.code === 'Space' || e.code === 'KeyX' || e.code === 'Enter') { if (dn && !e.repeat && !this.kick()) this.drop(this.ents[0]); return true; }
        return false;
      },
      tick(dt) {
        this.decay(dt); dt = Math.min(dt, 0.05);
        for (const p of this.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 14 * dt; } this.fx = this.fx.filter(p => p.t < p.life);
        if (this.banner) { this.banner.life -= dt; if (this.banner.life <= 0) this.banner = null; }
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        for (const e of this.ents) if (!e.alive) e.dieT += dt;
        if (this.cd > 0) { this.cd -= dt; return; }
        this.rt += dt;
        for (let i = 0; i < C * R; i++) if (this.fl[i] > 0) this.fl[i] = Math.max(0, this.fl[i] - dt);
        for (const b of this.bombs) if (!b.done) { b.t -= dt; b.age += dt; }
        for (let k = 0; k < 20; k++) { const b = this.bombs.find(q => !q.done && q.t <= 0); if (!b) break; this.boom(b); }
        this.bombs = this.bombs.filter(b => !b.done);
        const P = this.ents[0];
        if (P.alive) { P.want = this.playerWant(); this.stepEnt(P, dt); }
        for (const e of this.ents) if (e.bot && e.alive) { e.think -= dt; if (!e.mv && e.think <= 0) this.botThink(e); this.stepEnt(e, dt); }
        if (this.rt > 75) {
          if (this.sdI === 0 && this.sdT === 0) this.banner = { t: 'HURRY UP!', s: 'the walls are closing in', life: 1.6 };
          this.sdT -= dt;
          while (this.sdT <= 0 && this.sdI < this.spiral.length) {
            this.sdT += 0.26; const [x, y] = this.spiral[this.sdI++], i = y * C + x;
            if (this.map[i] === 1) continue;
            this.map[i] = 1; this.pw[i] = 0; this.hid[i] = 0; this.bombs = this.bombs.filter(b => !(b.x === x && b.y === y)); sfx(120, 0.06, 0.05, 'square');
            for (const e of this.ents) if (e.alive && Math.round(e.x) === x && Math.round(e.y) === y) this.kill(e);
            for (const e of this.ents) if (e.mv && e.mv[0] === x && e.mv[1] === y) e.mv = [Math.round(e.x), Math.round(e.y)];
            break;
          }
        }
        for (const e of this.ents) if (e.alive && this.fl[Math.round(e.y) * C + Math.round(e.x)] > 0) this.kill(e);
        const alive = this.ents.filter(e => e.alive);
        if (this.endT < 0 && (!P.alive || alive.length <= 1)) this.endT = 1.1;
        if (this.endT >= 0) {
          this.endT -= dt;
          if (this.endT < 0) {
            if (P.alive) { this.score++; this.best = Math.max(this.best, this.score); QG.save(KEY, this.best); JING('win', this); this.rnd++; this.newRound(); this.banner = { t: 'YOU WIN!', s: 'round ' + (this.rnd - 1) + ' is yours', life: 1.6 }; this.cd = 1.6; }
            else { this.hearts--; if (this.hearts <= 0) { QG.over(this, KEY); this.msg = 'Blown up.'; } else { this.rnd++; this.newRound(); this.banner = { t: 'KO!', s: this.hearts + (this.hearts === 1 ? ' heart' : ' hearts') + ' left', life: 1.6 }; this.cd = 1.6; } }
          }
        }
      },
      icon(c, k, x, y, s) {
        c.save(); c.translate(x, y);
        if (k === 1) { c.fillStyle = '#1d1f2a'; c.beginPath(); c.arc(0, s * 0.08, s * 0.28, 0, TAU); c.fill(); c.strokeStyle = '#ffd23f'; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(s * 0.12, -s * 0.16); c.quadraticCurveTo(s * 0.2, -s * 0.34, s * 0.32, -s * 0.3); c.stroke(); }
        else if (k === 2) { c.fillStyle = '#ff6a2a'; c.beginPath(); c.moveTo(0, -s * 0.36); c.bezierCurveTo(s * 0.34, -s * 0.05, s * 0.3, s * 0.32, 0, s * 0.32); c.bezierCurveTo(-s * 0.3, s * 0.32, -s * 0.34, -s * 0.05, 0, -s * 0.36); c.fill(); c.fillStyle = '#ffe14a'; c.beginPath(); c.arc(0, s * 0.12, s * 0.14, 0, TAU); c.fill(); }
        else { c.fillStyle = '#ffe14a'; c.beginPath(); c.moveTo(s * 0.08, -s * 0.36); c.lineTo(-s * 0.22, s * 0.04); c.lineTo(-s * 0.02, s * 0.04); c.lineTo(-s * 0.1, s * 0.36); c.lineTo(s * 0.22, -s * 0.06); c.lineTo(s * 0.02, -s * 0.06); c.closePath(); c.fill(); }
        c.restore();
      },
      critter(c, e, cx, cy, s) {
        const p = e.p, bob = e.mv ? Math.abs(Math.sin(e.walk * 13)) * s * 0.06 : 0;
        let sq = 1, al = 1; if (!e.alive) { sq = Math.max(0.05, 1 - e.dieT * 1.4); al = Math.max(0, 1 - e.dieT * 0.9); }
        c.save(); c.globalAlpha = al; c.translate(cx, cy + s * 0.12);
        c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, s * 0.26, s * 0.3, s * 0.1, 0, 0, TAU); c.fill();
        c.scale(1 + (1 - sq) * 0.6, sq); c.translate(0, -bob);
        const ph = e.mv ? Math.sin(e.walk * 13) : 0;
        c.fillStyle = p.d; c.beginPath(); c.ellipse(-s * 0.14, s * 0.22 + ph * s * 0.03, s * 0.1, s * 0.07, 0, 0, TAU); c.ellipse(s * 0.14, s * 0.22 - ph * s * 0.03, s * 0.1, s * 0.07, 0, 0, TAU); c.fill();
        const g = c.createRadialGradient(-s * 0.1, -s * 0.12, s * 0.05, 0, 0, s * 0.36); g.addColorStop(0, p.b); g.addColorStop(1, p.d);
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 0.32, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = Math.max(1, s * 0.04); c.stroke();
        c.fillStyle = p.leaf; c.beginPath(); c.ellipse(s * 0.06, -s * 0.38, s * 0.12, s * 0.05, -0.6, 0, TAU); c.fill(); c.strokeStyle = p.leaf; c.lineWidth = s * 0.035; c.beginPath(); c.moveTo(0, -s * 0.3); c.lineTo(s * 0.02, -s * 0.38); c.stroke();
        const [fx, fy] = D4[e.face], ex = fx * s * 0.08, ey = fy * s * 0.06 - s * 0.04;
        if (e.alive) {
          c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex - s * 0.11, ey, s * 0.085, s * 0.11, 0, 0, TAU); c.ellipse(ex + s * 0.11, ey, s * 0.085, s * 0.11, 0, 0, TAU); c.fill();
          c.fillStyle = '#1b1b24'; c.beginPath(); c.arc(ex - s * 0.11 + fx * s * 0.03, ey + fy * s * 0.03, s * 0.045, 0, TAU); c.arc(ex + s * 0.11 + fx * s * 0.03, ey + fy * s * 0.03, s * 0.045, 0, TAU); c.fill();
          if (fy !== -1) { c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = s * 0.035; c.beginPath(); c.arc(ex, ey + s * 0.1, s * 0.06, 0.2, Math.PI - 0.2); c.stroke(); }
        } else { c.strokeStyle = '#1b1b24'; c.lineWidth = s * 0.05; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * s * 0.11 - s * 0.05, -s * 0.09); c.lineTo(sx * s * 0.11 + s * 0.05, s * 0.01); c.moveTo(sx * s * 0.11 + s * 0.05, -s * 0.09); c.lineTo(sx * s * 0.11 - s * 0.05, s * 0.01); c.stroke(); } }
        c.restore();
        if (!e.alive && e.dieT < 1.2) for (let i = 0; i < 4; i++) { const a = e.dieT * 5 + i * TAU / 4; this.icon(c, 3, cx + Math.cos(a) * s * 0.4, cy - s * 0.4 + Math.sin(a) * s * 0.12, s * 0.5); }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, ts = this.ts, gx = this.gx, gy = this.gy;
        const bg = c.createLinearGradient(0, -this.oy, 0, this.H); bg.addColorStop(0, '#2a1f5c'); bg.addColorStop(1, '#4a2a6a'); c.fillStyle = bg; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        c.fillStyle = 'rgba(255,255,255,.05)'; for (let y = -this.oy; y < this.H; y += 28) for (let x = -this.ox + ((y / 28) % 2) * 14; x < this.W; x += 28) { c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        c.fillStyle = 'rgba(0,0,0,.35)'; QG.rr(c, gx - 6, gy - 2, ts * C + 12, ts * R + 14, 14); c.fill();
        for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
          const i = y * C + x, px = gx + x * ts, py = gy + y * ts;
          if (this.map[i] !== 1) { c.fillStyle = (x + y) % 2 ? '#7cc95a' : '#72bd50'; c.fillRect(px, py, ts, ts); if (y > 0 && this.map[i - C] === 1) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(px, py, ts, ts * 0.22); } }
        }
        for (let i = 0; i < C * R; i++) if (this.pw[i]) { const x = i % C, y = (i / C) | 0, px = gx + x * ts, py = gy + y * ts, bb = Math.sin(this.rt * 6 + i) * ts * 0.04; c.fillStyle = ['', '#5a6aff', '#ff4a5a', '#2fb36a'][this.pw[i]]; QG.rr(c, px + ts * 0.12, py + ts * 0.12 + bb, ts * 0.76, ts * 0.76, ts * 0.18); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, ts * 0.06); c.stroke(); this.icon(c, this.pw[i], px + ts / 2, py + ts / 2 + bb, ts * 0.9); }
        for (const b of this.bombs) {
          const px = gx + (b.x + 0.5) * ts, py = gy + (b.y + 0.5) * ts, pul = 1 + Math.sin(b.age * (8 + (FUSE - b.t) * 6)) * 0.07;
          c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(px, py + ts * 0.3, ts * 0.3, ts * 0.1, 0, 0, TAU); c.fill();
          c.save(); c.translate(px, py + ts * 0.04); c.scale(pul, 1 / pul);
          const g = c.createRadialGradient(-ts * 0.1, -ts * 0.12, ts * 0.03, 0, 0, ts * 0.36); g.addColorStop(0, '#5a5f7a'); g.addColorStop(1, '#14151f'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, ts * 0.34, 0, TAU); c.fill();
          c.fillStyle = '#3a3d52'; c.fillRect(-ts * 0.08, -ts * 0.42, ts * 0.16, ts * 0.1);
          c.strokeStyle = '#d9b46a'; c.lineWidth = Math.max(1, ts * 0.05); c.beginPath(); c.moveTo(0, -ts * 0.42); c.quadraticCurveTo(ts * 0.1, -ts * 0.56, ts * 0.22, -ts * 0.52); c.stroke();
          c.fillStyle = Math.random() < 0.5 ? '#ffe14a' : '#ff7a2a'; c.beginPath(); c.arc(ts * 0.22, -ts * 0.52, ts * (0.06 + Math.random() * 0.05), 0, TAU); c.fill();
          c.restore();
        }
        for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
          const i = y * C + x, f = this.fl[i]; if (f <= 0) continue;
          const px = gx + x * ts, py = gy + y * ts, a = Math.min(1, f / FL * 1.6), sz = ts * (0.36 + 0.1 * Math.sin(f * 30));
          c.globalAlpha = a;
          for (const lay of [['#ff5a1f', 1], ['#ffb02a', 0.68], ['#fff3b0', 0.34]]) {
            c.fillStyle = lay[0]; const r = sz * lay[1];
            c.beginPath(); c.arc(px + ts / 2, py + ts / 2, r, 0, TAU); c.fill();
            if (x + 1 < C && this.fl[i + 1] > 0) c.fillRect(px + ts / 2, py + ts / 2 - r, ts, r * 2);
            if (y + 1 < R && this.fl[i + C] > 0) c.fillRect(px + ts / 2 - r, py + ts / 2, r * 2, ts);
          }
          c.globalAlpha = 1;
        }
        const order = this.ents.slice().sort((a, b) => a.y - b.y);
        for (let y = 0; y < R; y++) {
          for (let x = 0; x < C; x++) {
            const i = y * C + x, v = this.map[i], px = gx + x * ts, py = gy + y * ts;
            if (v === 1) {
              const edge = x === 0 || y === 0 || x === C - 1 || y === R - 1;
              c.fillStyle = edge ? '#3b3466' : '#50468a'; c.fillRect(px, py + ts * 0.2, ts, ts * 0.8);
              c.fillStyle = edge ? '#5a4f94' : '#7b6fc4'; QG.rr(c, px + 1, py - ts * 0.04, ts - 2, ts * 0.86, ts * 0.14); c.fill();
              c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(px + ts * 0.16, py + ts * 0.06, ts * 0.5, ts * 0.08);
            } else if (v === 2) {
              c.fillStyle = '#8a5328'; c.fillRect(px + ts * 0.06, py + ts * 0.14, ts * 0.88, ts * 0.84);
              c.fillStyle = '#c98a4b'; QG.rr(c, px + ts * 0.06, py + ts * 0.02, ts * 0.88, ts * 0.8, ts * 0.08); c.fill();
              c.strokeStyle = '#8a5328'; c.lineWidth = Math.max(1, ts * 0.06); c.strokeRect(px + ts * 0.16, py + ts * 0.12, ts * 0.68, ts * 0.6);
              c.beginPath(); c.moveTo(px + ts * 0.16, py + ts * 0.12); c.lineTo(px + ts * 0.84, py + ts * 0.72); c.moveTo(px + ts * 0.84, py + ts * 0.12); c.lineTo(px + ts * 0.16, py + ts * 0.72); c.stroke();
            }
          }
          for (const e of order) if (Math.round(e.y) === y) this.critter(c, e, gx + (e.x + 0.5) * ts, gy + (e.y + 0.5) * ts, ts);
        }
        for (const p of this.fx) { c.globalAlpha = Math.max(0, 1 - p.t / p.life); c.fillStyle = p.c; c.fillRect(gx + p.x * ts, gy + p.y * ts, p.s * ts, p.s * ts); } c.globalAlpha = 1;
        c.restore();
        /* HUD */
        for (let i = 0; i < 3; i++) { const x = 22 + i * 26, y = 26; c.fillStyle = i < this.hearts ? '#ff4d6a' : 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(x, y + 7); c.bezierCurveTo(x - 12, y - 2, x - 6, y - 11, x, y - 4); c.bezierCurveTo(x + 6, y - 11, x + 12, y - 2, x, y + 7); c.fill(); }
        QG.T(c, 'ROUND ' + this.rnd, w / 2, 20, F(15), '#ffe14a');
        const tl = Math.max(0, 75 - this.rt); QG.T(c, this.rt > 75 ? 'HURRY!' : Math.floor(tl / 60) + ':' + String(Math.floor(tl % 60)).padStart(2, '0'), w / 2, 40, F(12), this.rt > 65 ? '#ff6a6a' : '#d6ccff');
        QG.T(c, 'WINS ' + this.score, w - 14, 20, F(15), '#fff', 'right');
        this.ents.forEach((e, k) => { const x = w - 96 + k * 24, y = 42; c.globalAlpha = e.alive ? 1 : 0.3; c.fillStyle = e.p.b; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 1; });
        if (this.tch && this.state === 'run') {
          const B = this.bb, dn = this.used(this.ents[0]) < this.ents[0].bombs;
          c.fillStyle = dn ? 'rgba(255,90,60,.85)' : 'rgba(120,110,160,.6)'; c.beginPath(); c.arc(B.x, B.y, B.r, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
          this.icon(c, 1, B.x, B.y - 6, B.r * 1.2); QG.T(c, 'BOMB', B.x, B.y + 22, F(11), '#fff');
          if (this.stick) { const s = this.stick; c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.arc(s.cx, s.cy, 50, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(s.cx + clamp(s.x - s.cx, -50, 50), s.cy + clamp(s.y - s.cy, -50, 50), 20, 0, TAU); c.fill(); }
          else QG.T(c, 'drag anywhere to walk', w * 0.36, this.h - 70, F(10), 'rgba(255,255,255,.45)');
        }
        if (this.banner && this.state === 'run') { const b = this.banner, a = Math.min(1, b.life * 3); c.globalAlpha = a; c.fillStyle = 'rgba(20,12,50,.75)'; QG.rr(c, w / 2 - 130, gy + ts * R / 2 - 46, 260, 86, 18); c.fill(); QG.T(c, b.t, w / 2, gy + ts * R / 2 - 14, F(30), '#ffe14a'); QG.T(c, b.s, w / 2, gy + ts * R / 2 + 20, QG.F(13, 'Figtree,sans-serif', 700), '#fff'); c.globalAlpha = 1; }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('blastgrid', { bg: ['#2a1f5c', '#4a2a6a'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#ffffff', dim: '#d6ccff', panel: '#2a1f5c', pfg: '#fff', dark: true, line: '#ffe14a', lw: 0, r: 18, pal: ['#ff5d73', '#86d65e', '#58c6ff', '#ffe14a'], good: '#86d65e', bad: '#ff4d6a', font: '"Bungee","Lilita One","Arial Black",sans-serif', fw: 400, fs: 1, mono: '"Figtree",system-ui,sans-serif', mw: 700, ms: 1, veil: 'rgba(30,18,70,.78)', vfg: '#ffe14a', slide: '#2a1f5c', sbgc: '#2a1f5c', sfg: '#fff', sdim: '#d6ccff', stag: '#ffe14a', tsize: 28, tfw: 400, tls: '.02em', frame: '' });
  NEW_SLIDES.push(mk(makeBlastGrid(SKINS.blastgrid), 'Blast Grid', SKINS.blastgrid, 'You vs Ruby, Moss and Sky in a maze full of crates. Drop bombs, grab bigger blasts and extra bombs, and be the last critter standing. After 75 seconds the walls start closing in.', '#bombs #partygame #retro', 14.8e9, 3.6e9, 2.2e9, 'bomber'));
