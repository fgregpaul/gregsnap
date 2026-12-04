  /* ===== Light Trails: neon light-cycle duel vs 3 bots (inspired by light-cycle arcade games; original look) ===== */
  function makeTrails(sk) {
    const KEY = 'lighttrails', D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const RD = [{ n: 'YOU', c: '#3af2ff' }, { n: 'VOLT', c: '#ff3ad0' }, { n: 'EMBER', c: '#ffb02a' }, { n: 'LIME', c: '#9dff3a' }];
    const F = (s, wt) => QG.F(s, '"Orbitron","Audiowide","Arial Black",sans-serif', wt || 800);
    return Object.assign({
      sk, hold: true, title: 'Light Trails', how: 'Swipe to steer (or tap left/right side to turn, arrows on keyboard). Don\'t hit any wall or trail. Outlast the bots.',
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      occ: null, gw: 0, gh: 0, cs: 8, rd: [], acc: 0, spd: 16, q: [], hearts: 3, rnd: 1, cd: 0, endT: -1, banner: null, sparks: [], t: 0, sw: null, place: 0,
      layout() {
        const cs = Math.max(7, Math.floor(Math.min(this.w, this.h * 0.72) / 44));
        const gw = Math.floor((this.w - 16) / cs), gh = Math.floor((this.h - 74) / cs);
        if (cs !== this.cs || gw !== this.gw || gh !== this.gh) { this.cs = cs; this.gw = gw; this.gh = gh; if (this.state === 'run') this.newRound(true); else this.newRound(true); }
        this.ax = Math.round((this.w - gw * cs) / 2); this.ay = 60;
      },
      reset() { this.score = 0; this.hearts = 3; this.rnd = 1; this.floats = []; this.newRound(); },
      enter() { if (this.state !== 'run') { this.reset(); this.state = 'ready'; } },
      newRound(keepBanner) {
        const W = this.gw, H = this.gh; if (!W || !H) return;
        this.occ = new Uint8Array(W * H);
        const st = [[W >> 1, H - 4, 0], [W >> 1, 3, 2], [3, H >> 1, 1], [W - 4, H >> 1, 3]];
        this.rd = RD.map((r, k) => ({ k, r, x: st[k][0], y: st[k][1], d: st[k][2], alive: true, pts: [[st[k][0], st[k][1]]], fade: 1, bot: k > 0, agg: Math.min(0.9, 0.25 + this.score * 0.05), cells: [] }));
        for (const r of this.rd) this.mark(r, r.x, r.y);
        this.q = []; this.acc = 0; this.spd = Math.min(26, 15 + (this.rnd - 1) * 0.9); this.cd = 2.2; this.endT = -1; this.place = 0; this.sparks = [];
        if (!keepBanner) this.banner = null;
      },
      mark(r, x, y) { this.occ[y * this.gw + x] = r.k + 1; r.cells.push(y * this.gw + x); },
      blocked(x, y) { return x < 0 || y < 0 || x >= this.gw || y >= this.gh || this.occ[y * this.gw + x] > 0; },
      flood(sx, sy, cap, extra) {
        if (this.blocked(sx, sy)) return 0;
        const W = this.gw, seen = new Uint8Array(W * this.gh), q = [sy * W + sx]; seen[q[0]] = 1; if (extra) for (const j of extra) seen[j] = 1;
        for (let i = 0; i < q.length && q.length < cap; i++) { const p = q[i], x = p % W, y = (p / W) | 0; for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy; if (this.blocked(nx, ny)) continue; const j = ny * W + nx; if (seen[j]) continue; seen[j] = 1; q.push(j); } }
        return q.length;
      },
      botDir(r) {
        const others = this.rd.filter(o => o !== r && o.alive), heads = [];
        for (const o of others) for (const [dx, dy] of D4) { const nx = o.x + dx, ny = o.y + dy; if (!this.blocked(nx, ny)) heads.push(ny * this.gw + nx); }
        const P = this.rd[0];
        let best = r.d, bs = -1e9;
        for (const turn of [0, -1, 1]) {
          const d = (r.d + turn + 4) % 4, nx = r.x + D4[d][0], ny = r.y + D4[d][1];
          if (this.blocked(nx, ny)) continue;
          let s = this.flood(nx, ny, 700, heads) * 1.0;
          let run = 0; for (let k = 1; k < 8; k++) { if (this.blocked(r.x + D4[d][0] * k, r.y + D4[d][1] * k)) break; run++; }
          s += run * 3 + (turn === 0 ? 6 : 0) + Math.random() * 8;
          if (P.alive && r.agg > 0.3) { const tx = P.x + D4[P.d][0] * 7, ty = P.y + D4[P.d][1] * 7; s -= (Math.abs(nx - tx) + Math.abs(ny - ty)) * r.agg * 1.2; }
          if (s > bs) { bs = s; best = d; }
        }
        return best;
      },
      turn(d) { const last = this.q.length ? this.q[this.q.length - 1] : this.rd[0].d; if (d === last || (d + 2) % 4 === last) return; if (this.q.length < 3) this.q.push(d); },
      crash(r) {
        if (!r.alive) return; r.alive = false; r.fade = 1;
        const cx = this.ax + (r.x + 0.5) * this.cs, cy = this.ay + (r.y + 0.5) * this.cs;
        for (let i = 0; i < 26; i++) { const a = rand(0, TAU), v = rand(60, 320); this.sparks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(0.4, 1), c: r.r.c }); }
        if (r.bot) { this.place++; sfx(300, 0.25, 0.05, 'sawtooth'); } else { this.shake = 1; this.flash = 0.5; buzz(90); sfx(110, 0.5, 0.08, 'sawtooth'); }
      },
      step() {
        const L = this.rd.filter(r => r.alive);
        const P = this.rd[0]; if (P.alive && this.q.length) P.d = this.q.shift();
        for (const r of L) if (r.bot) r.d = this.botDir(r);
        const nxt = L.map(r => [r.x + D4[r.d][0], r.y + D4[r.d][1]]);
        const die = new Set();
        L.forEach((r, i) => { const [x, y] = nxt[i]; if (this.blocked(x, y)) die.add(r); L.forEach((o, j) => { if (j !== i && nxt[j][0] === x && nxt[j][1] === y) die.add(r); }); });
        L.forEach((r, i) => {
          if (die.has(r)) return;
          const [x, y] = nxt[i]; const last = r.pts[r.pts.length - 1], prev = r.pts[r.pts.length - 2];
          if (prev && (prev[0] === last[0]) === (last[0] === x) && (prev[1] === last[1]) === (last[1] === y)) { last[0] = x; last[1] = y; } else r.pts.push([x, y]);
          r.x = x; r.y = y; this.mark(r, x, y);
        });
        for (const r of die) this.crash(r);
      },
      bind(cv) {
        const pos = e => ptrPos(cv, e);
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.state !== 'run') return; const p = pos(e); this.sw = { id: e.pointerId, x: p[0], y: p[1], used: false }; });
        cv.addEventListener('pointermove', e => {
          const s = this.sw; if (!s || s.id !== e.pointerId) return; const p = pos(e), dx = p[0] - s.x, dy = p[1] - s.y;
          if (Math.hypot(dx, dy) > 20) { this.turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); s.x = p[0]; s.y = p[1]; s.used = true; }
        });
        const up = e => { const s = this.sw; if (!s || s.id !== e.pointerId) return; if (!s.used && this.state === 'run') { const last = this.q.length ? this.q[this.q.length - 1] : this.rd[0].d; this.turn((last + (s.x < this.w / 2 ? 3 : 1)) % 4); } this.sw = null; };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { this.sw = null; });
      },
      key(e) {
        if (e.type !== 'keydown') return false;
        const M = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.code];
        if (M !== undefined) { if (!this.kick()) this.turn(M); return true; }
        if (e.code === 'Space' || e.code === 'Enter') { this.kick(); return true; }
        return false;
      },
      tick(dt) {
        this.decay(dt); this.t += dt;
        for (const p of this.sparks) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; } this.sparks = this.sparks.filter(p => p.t < p.life);
        if (this.banner) { this.banner.life -= dt; if (this.banner.life <= 0) this.banner = null; }
        for (const r of this.rd) if (!r.alive && r.fade > 0) { r.fade -= dt * 1.2; if (r.fade <= 0) { for (const j of r.cells) if (this.occ[j] === r.k + 1) this.occ[j] = 0; r.cells = []; } }
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        if (this.cd > 0) { const before = Math.ceil(this.cd); this.cd -= dt; const after = Math.ceil(this.cd); if (after !== before && after > 0 && after <= 3) sfx(440, 0.08, 0.05, 'square'); if (this.cd <= 0) sfx(880, 0.15, 0.06, 'square'); return; }
        this.acc += dt * this.spd;
        while (this.acc >= 1 && this.endT < 0) { this.acc -= 1; this.step(); }
        const P = this.rd[0], L = this.rd.filter(r => r.alive);
        if (this.endT < 0 && (!P.alive || L.length <= 1)) this.endT = 1.2;
        if (this.endT >= 0) {
          this.endT -= dt;
          if (this.endT < 0) {
            const won = P.alive, pts = this.place + (won ? 2 : 0);
            this.score += pts; this.best = Math.max(this.best, this.score); QG.save(KEY, this.best);
            if (won) { JING('win', this); this.rnd++; this.newRound(); this.banner = { t: 'LAST ONE RIDING', s: '+' + pts + ' points', life: 2 }; }
            else { this.hearts--; if (this.hearts <= 0) { QG.over(this, KEY); this.msg = 'Derezzed.'; return; } this.rnd++; this.newRound(); this.banner = { t: 'CRASHED', s: '+' + pts + ' · ' + this.hearts + (this.hearts === 1 ? ' life' : ' lives') + ' left', life: 2 }; }
          }
        }
      },
      draw() {
        const c = this.ctx, w = this.w, cs = this.cs, ax = this.ax, ay = this.ay, AW = this.gw * cs, AH = this.gh * cs;
        c.fillStyle = '#05040e'; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        const hz = c.createLinearGradient(0, -this.oy, 0, this.H); hz.addColorStop(0, 'rgba(120,30,180,.25)'); hz.addColorStop(0.5, 'rgba(0,0,0,0)'); hz.addColorStop(1, 'rgba(0,120,200,.2)'); c.fillStyle = hz; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 7, rand(-1, 1) * this.shake * 7);
        c.fillStyle = '#0a0a1e'; c.fillRect(ax, ay, AW, AH);
        c.strokeStyle = 'rgba(80,120,255,.13)'; c.lineWidth = 1; c.beginPath();
        for (let x = 0; x <= this.gw; x += 4) { c.moveTo(ax + x * cs + 0.5, ay); c.lineTo(ax + x * cs + 0.5, ay + AH); }
        for (let y = 0; y <= this.gh; y += 4) { c.moveTo(ax, ay + y * cs + 0.5); c.lineTo(ax + AW, ay + y * cs + 0.5); }
        c.stroke();
        c.strokeStyle = '#6a5aff'; c.lineWidth = 3; c.shadowColor = '#6a5aff'; c.shadowBlur = 12; c.strokeRect(ax - 1.5, ay - 1.5, AW + 3, AH + 3); c.shadowBlur = 0;
        c.lineCap = 'square'; c.lineJoin = 'miter';
        for (const r of this.rd) {
          if (!r.alive && r.fade <= 0) continue;
          const a = r.alive ? 1 : Math.max(0, r.fade), fl = !r.alive ? (Math.sin(this.t * 40) > 0 ? 1 : 0.5) : 1;
          const path = () => { c.beginPath(); r.pts.forEach((p, i) => { const x = ax + (p[0] + 0.5) * cs, y = ay + (p[1] + 0.5) * cs; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); };
          c.globalAlpha = a * 0.22 * fl; c.strokeStyle = r.r.c; c.lineWidth = cs * 1.4; path(); c.stroke();
          c.globalAlpha = a * fl; c.lineWidth = cs * 0.55; path(); c.stroke();
          c.globalAlpha = a * 0.9 * fl; c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(1, cs * 0.16); path(); c.stroke();
          c.globalAlpha = 1;
          if (r.alive) {
            const hx = ax + (r.x + 0.5) * cs, hy = ay + (r.y + 0.5) * cs, [dx, dy] = D4[r.d];
            c.save(); c.translate(hx, hy); c.rotate(Math.atan2(dy, dx));
            c.shadowColor = r.r.c; c.shadowBlur = 14; c.fillStyle = r.r.c;
            c.beginPath(); c.moveTo(cs * 1.1, 0); c.lineTo(-cs * 0.4, -cs * 0.7); c.lineTo(-cs * 0.9, -cs * 0.5); c.lineTo(-cs * 0.9, cs * 0.5); c.lineTo(-cs * 0.4, cs * 0.7); c.closePath(); c.fill();
            c.shadowBlur = 0; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cs * 0.7, 0); c.lineTo(-cs * 0.2, -cs * 0.3); c.lineTo(-cs * 0.2, cs * 0.3); c.closePath(); c.fill();
            c.restore();
            if (this.cd > 0) QG.T(c, r.r.n, hx, hy + (r.y > this.gh / 2 ? -cs * 2.4 : cs * 2.6), F(10), r.r.c);
          }
        }
        for (const p of this.sparks) { c.globalAlpha = Math.max(0, 1 - p.t / p.life); c.fillStyle = p.c; c.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); } c.globalAlpha = 1;
        c.restore();
        QG.T(c, 'ROUND ' + this.rnd, 16, 22, F(13), '#c8b8ff', 'left');
        for (let i = 0; i < 3; i++) { c.fillStyle = i < this.hearts ? '#3af2ff' : 'rgba(255,255,255,.15)'; c.save(); c.translate(22 + i * 20, 42); c.rotate(Math.PI / 4); c.fillRect(-5, -5, 10, 10); c.restore(); }
        QG.T(c, String(this.score), w - 16, 26, F(24), '#fff', 'right'); QG.T(c, 'BEST ' + this.best, w - 16, 46, F(9, 600), 'rgba(200,184,255,.7)', 'right');
        this.rd.forEach((r, k) => { c.globalAlpha = r.alive ? 1 : 0.25; c.fillStyle = r.r.c; c.fillRect(w / 2 - 44 + k * 22, 30, 16, 5); c.globalAlpha = 1; });
        if (this.state === 'run' && this.cd > 0) { const n = Math.ceil(this.cd); QG.T(c, n > 3 ? 'READY' : String(n), w / 2, ay + AH / 2, F(n > 3 ? 34 : 64), '#fff'); }
        if (this.banner && this.state === 'run') { const b = this.banner; c.globalAlpha = Math.min(1, b.life * 2); QG.T(c, b.t, w / 2, ay + AH * 0.32, F(22), '#3af2ff'); QG.T(c, b.s, w / 2, ay + AH * 0.32 + 28, F(12, 600), '#fff'); c.globalAlpha = 1; }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('lighttrails', { bg: ['#05040e', '#0a0a1e'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#e8f6ff', dim: '#8a86c8', panel: '#0a0a1e', pfg: '#e8f6ff', dark: true, line: '#3af2ff', lw: 0, glow: 10, r: 4, pal: ['#3af2ff', '#ff3ad0', '#ffb02a', '#9dff3a'], good: '#9dff3a', bad: '#ff3ad0', font: '"Orbitron","Audiowide","Arial Black",sans-serif', fw: 800, fs: 0.92, mono: '"Share Tech Mono","DM Mono",monospace', mw: 400, ms: 1, veil: 'rgba(5,4,14,.8)', vfg: '#3af2ff', slide: '#05040e', sbgc: '#05040e', sfg: '#e8f6ff', sdim: '#8a86c8', stag: '#3af2ff', tsize: 24, tfw: 800, tls: '.12em', frame: '' });
  NEW_SLIDES.push(mk(makeTrails(SKINS.lighttrails), 'Light Trails', SKINS.lighttrails, 'Four neon bikes, one dark arena. Every bike leaves a wall of light behind it. Swipe to turn, trap the bots, and be the last one riding. It gets faster every round.', '#neon #lightcycle #retro', 11.9e9, 2.4e9, 1.7e9, 'trails'));
