  /* ===== Lawn Lords: territory-grab mower game (paper.io-style), original ===== */
  function makeLawn(sk) {
    const N = 60, NB = 5, SP_ME = 6, SP_BOT = 4.8, WIN = 0.45;
    const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const COLS = ['#ff4f6d', '#2f8bff', '#ffb300', '#a45cf0', '#12c2a4', '#ff7a2f'];
    const hx2 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const shade = (h, k) => { const a = hx2(h); return 'rgb(' + a.map(v => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k))).join(',') + ')'; };
    const CC = COLS.map(h => ({ base: h, lite: shade(h, 0.28), trail: shade(h, 0.5), dark: shade(h, -0.32) }));
    return Object.assign({
      sk, hold: true, title: 'Lawn Lords', how: 'Swipe to steer your mower. Loop back home to claim the grass. Cut other trails!',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], ents: [], owner: null, trailO: null, cnt: [], ptr: null, down: false, start: null, kills: 0, peak: 0, t: 0, cntT: 0, S: 24,
      layout() { },
      inb(x, y) { return x >= 0 && y >= 0 && x < N && y < N; },
      spawn(e) {
        let ok = false, x = 0, y = 0;
        for (let k = 0; k < 120 && !ok; k++) {
          x = Math.floor(rand(5, N - 5)); y = Math.floor(rand(5, N - 5)); ok = true;
          for (let j = -4; j <= 4 && ok; j++) for (let i = -4; i <= 4; i++) { const q = (y + j) * N + x + i; if (this.owner[q] || this.trailO[q]) { ok = false; break; } }
        }
        if (!ok) { x = Math.floor(rand(5, N - 5)); y = Math.floor(rand(5, N - 5)); }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = (y + j) * N + x + i; this.owner[q] = e.id; this.trailO[q] = 0; }
        e.cx = x; e.cy = y; e.p = 0; e.vx = 0; e.vy = 0; e.trail = []; e.alive = true; e.respawn = 0; e.q = []; e.phase = 0; e.steps = 0; e.target = null; e.plan = null; e.mode = 'home';
        const d = (Math.abs(x - N / 2) > Math.abs(y - N / 2)) ? (x > N / 2 ? DIRS[2] : DIRS[0]) : (y > N / 2 ? DIRS[3] : DIRS[1]);
        e.dx = d[0]; e.dy = d[1];
      },
      reset() {
        this.owner = new Uint8Array(N * N); this.trailO = new Uint8Array(N * N); this.cnt = new Array(NB + 2).fill(0);
        this.ents = []; for (let i = 0; i <= NB; i++) { const e = { id: i + 1, name: i ? rname() : 'you', cx: 0, cy: 0, dx: 1, dy: 0, p: 0, trail: [], alive: true, respawn: 0, q: [], phase: 0, steps: 0 }; this.ents.push(e); this.spawn(e); }
        this.ents[0].dx = 1; this.ents[0].dy = 0;
        this.floats = []; this.kills = 0; this.score = 9; this.peak = 9; this.t = 0; this.cntT = 0; this.ptr = null; this.start = null; this.count();
        this.cam = { x: this.ents[0].cx + 0.5, y: this.ents[0].cy + 0.5 }; this.state = 'ready';
      },
      enter() { this.reset(); },
      count() { this.cnt.fill(0); for (let i = 0; i < N * N; i++) if (this.owner[i]) this.cnt[this.owner[i]]++; },
      setDir(dx, dy) {
        const e = this.ents[0], q = e.q, last = q.length ? q[q.length - 1] : [e.dx, e.dy]; if (last[0] === dx && last[1] === dy) return;
        if (!q.length && e.alive && this.state === 'run' && dx * e.dx + dy * e.dy === 0 && e.p < 0.55) { e.vx = e.dx * e.p; e.vy = e.dy * e.p; e.dx = dx; e.dy = dy; e.p = 0; return; } /* quick turn: take it right now, the head glides over */
        q.push([dx, dy]); if (q.length > 2) q.shift();
      },
      bind(cv) {
        const at = ev => { const r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
        const steer = (a, b, min) => { const dx = a.x - b.x, dy = a.y - b.y; if (Math.hypot(dx, dy) < min) return false; if (Math.abs(dx) > Math.abs(dy)) this.setDir(dx > 0 ? 1 : -1, 0); else this.setDir(0, dy > 0 ? 1 : -1); return true; };
        cv.addEventListener('pointerdown', ev => { if (this.kick()) return; this.down = true; this.start = at(ev); try { cv.setPointerCapture(ev.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', ev => {
          if (this.state !== 'run') return; const p = at(ev);
          if (this.down && this.start) { if (steer(p, this.start, 9)) this.start = p; }
          else if (ev.pointerType === 'mouse') steer(p, { x: this.w / 2, y: this.h / 2 }, 46);
        });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { this.down = false; this.start = null; }));
      },
      key(e) {
        if (e.type !== 'keydown') return false;
        if (this.state !== 'run') { if (e.key === ' ' || e.key === 'Enter') { this.kick(); return true; } return false; }
        if (e.key === 'ArrowLeft') this.setDir(-1, 0); else if (e.key === 'ArrowRight') this.setDir(1, 0); else if (e.key === 'ArrowUp') this.setDir(0, -1); else if (e.key === 'ArrowDown') this.setDir(0, 1); else return false;
        return true;
      },
      safe(e, d) { const x = e.cx + d[0], y = e.cy + d[1]; return this.inb(x, y) && this.trailO[y * N + x] !== e.id; },
      nearestOwn(e) {
        let best = 1e9, t = null; for (let i = 0; i < N * N; i++) if (this.owner[i] === e.id) { const x = i % N, y = (i / N) | 0, d = Math.abs(x - e.cx) + Math.abs(y - e.cy); if (d < best) { best = d; t = [x, y]; } } return t;
      },
      nearestEnemyTrail(e, maxD) {
        let best = maxD + 1, t = null; for (const o of this.ents) { if (o === e || !o.alive) continue; for (const i of o.trail) { const x = i % N, y = (i / N) | 0, d = Math.abs(x - e.cx) + Math.abs(y - e.cy); if (d < best) { best = d; t = [x, y]; } } } return t;
      },
      toward(e, tg) {
        let bd = null, bs = 1e9; for (const d of DIRS) { if (d[0] === -e.dx && d[1] === -e.dy) continue; if (!this.safe(e, d)) continue; const s = Math.abs(e.cx + d[0] - tg[0]) + Math.abs(e.cy + d[1] - tg[1]) + Math.random() * 0.4; if (s < bs) { bs = s; bd = d; } }
        return bd;
      },
      ai(e) {
        const home = this.owner[e.cy * N + e.cx] === e.id, cur = [e.dx, e.dy];
        let want = null;
        if (home && !e.trail.length) {
          e.phase = 0; e.mode = 'home'; e.plan = null;
          const nx = e.cx + e.dx, ny = e.cy + e.dy, stay = this.inb(nx, ny) && this.owner[ny * N + nx] === e.id;
          if (!stay || Math.random() < 0.28) {
            const opts = DIRS.filter(d => !(d[0] === -e.dx && d[1] === -e.dy) && this.safe(e, d));
            const out = opts.filter(d => { const x = e.cx + d[0], y = e.cy + d[1]; return this.owner[y * N + x] !== e.id; });
            const pickFrom = (Math.random() < 0.6 && out.length) ? out : opts; if (pickFrom.length) want = pick(pickFrom);
            if (want && this.owner[(e.cy + want[1]) * N + e.cx + want[0]] !== e.id) {
              e.mode = 'out'; e.phase = 0; e.steps = 0; const sd = Math.random() < 0.5 ? 1 : -1;
              e.plan = { a: Math.floor(rand(3, 9)), b: Math.floor(rand(3, 9)), d1: want, d2: [-want[1] * sd, want[0] * sd] };
              const h = Math.random() < 0.38 ? this.nearestEnemyTrail(e, 16) : null; if (h) { e.mode = 'hunt'; e.target = h; }
            }
          }
        } else if (e.trail.length) {
          const pl = e.plan || (e.plan = { a: 4, b: 4, d1: cur, d2: [cur[1], cur[0]] });
          if (e.trail.length > 26 && e.mode !== 'back') { e.mode = 'back'; e.target = this.nearestOwn(e); }
          if (e.mode === 'hunt') {
            const tg = this.nearestEnemyTrail(e, 18);
            if (!tg) { e.mode = 'back'; e.target = this.nearestOwn(e); } else want = this.toward(e, tg);
          }
          if (e.mode === 'out') {
            e.steps++;
            const leg = e.phase === 0 ? [pl.d1, pl.a] : e.phase === 1 ? [pl.d2, pl.b] : e.phase === 2 ? [[-pl.d1[0], -pl.d1[1]], pl.a + 2] : null;
            if (!leg) { e.mode = 'back'; e.target = this.nearestOwn(e); }
            else { if (e.steps > leg[1]) { e.phase++; e.steps = 0; return this.ai(e); } want = leg[0]; if (want[0] === -e.dx && want[1] === -e.dy || !this.safe(e, want)) { e.phase++; e.steps = 0; want = null; if (e.phase > 2) { e.mode = 'back'; e.target = this.nearestOwn(e); } } }
          }
          if (e.mode === 'back') { const tg = this.nearestOwn(e); if (tg) want = this.toward(e, tg); }
        }
        if (!want || (want[0] === -e.dx && want[1] === -e.dy) || !this.safe(e, want)) {
          const opts = DIRS.filter(d => !(d[0] === -e.dx && d[1] === -e.dy) && this.safe(e, d));
          want = opts.length ? (opts.find(d => d[0] === e.dx && d[1] === e.dy && Math.random() < 0.7) || pick(opts)) : null;
        }
        if (want) e.q = [want];
      },
      kill(v, why, killer) {
        if (!v.alive) return; v.alive = false;
        for (const i of v.trail) this.trailO[i] = 0; v.trail = [];
        for (let i = 0; i < N * N; i++) if (this.owner[i] === v.id) this.owner[i] = 0;
        if (v.id === 1) {
          this.shake = 0.9; this.flash = 0.6; sfx(150, 0.45, 0.07, 'sawtooth'); buzz(90);
          this.score = this.peak; this.finish(); this.msg = why; this.t_ = 0;
        } else {
          v.respawn = 3; if (killer && killer.id === 1) { this.kills++; this.floats.push({ t: 'MOWED ' + v.name, x: this.w / 2, y: this.h * 0.32, age: 0, c: 'good' }); sfx(700, 0.12, 0.06); sfx(950, 0.12, 0.04); }
        }
      },
      capture(e) {
        for (const i of e.trail) { this.owner[i] = e.id; this.trailO[i] = 0; } e.trail = [];
        const reach = new Uint8Array(N * N), st = [];
        const push = (x, y) => { const q = y * N + x; if (!reach[q] && this.owner[q] !== e.id) { reach[q] = 1; st.push(q); } };
        for (let i = 0; i < N; i++) { push(i, 0); push(i, N - 1); push(0, i); push(N - 1, i); }
        while (st.length) { const q = st.pop(), x = q % N, y = (q / N) | 0; if (x > 0) push(x - 1, y); if (x < N - 1) push(x + 1, y); if (y > 0) push(x, y - 1); if (y < N - 1) push(x, y + 1); }
        let gain = 0; for (let i = 0; i < N * N; i++) if (!reach[i] && this.owner[i] !== e.id) { this.owner[i] = e.id; gain++; }
        for (const o of this.ents) { if (o === e || !o.alive) continue; if (o.trail.some(i => this.owner[i] === e.id)) this.kill(o, 'Boxed in by ' + e.name + '!', e); }
        this.count();
        if (e.id === 1 && gain > 0) { this.floats.push({ t: '+' + (Math.round(gain / (N * N) * 1000) / 10) + '%', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); sfx(520, 0.08, 0.06, 'triangle'); sfx(780, 0.14, 0.05, 'triangle'); }
      },
      step(e) {
        if (e.id !== 1) this.ai(e);
        while (e.q.length) { const d = e.q.shift(); if (d[0] === -e.dx && d[1] === -e.dy) continue; e.dx = d[0]; e.dy = d[1]; break; }
        const nx = e.cx + e.dx, ny = e.cy + e.dy;
        if (!this.inb(nx, ny)) { this.kill(e, e.id === 1 ? 'Hit the fence!' : '', null); return; }
        e.cx = nx; e.cy = ny; const idx = ny * N + nx, t = this.trailO[idx];
        if (t) { if (t === e.id) { this.kill(e, 'Mowed your own trail!', null); return; } this.kill(this.ents[t - 1], this.ents[t - 1].id === 1 ? 'Cut off by ' + e.name + '!' : '', e); if (!e.alive) return; }
        if (this.owner[idx] === e.id) { if (e.trail.length) this.capture(e); }
        else { this.trailO[idx] = e.id; e.trail.push(idx); }
      },
      tick(dt) {
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        this.t += dt; this.cntT -= dt; if (this.cntT <= 0) { this.cntT = 0.25; this.count(); }
        for (const e of this.ents) {
          if (!e.alive) { if (e.id !== 1) { e.respawn -= dt; if (e.respawn <= 0) this.spawn(e); } continue; }
          e.p += (e.id === 1 ? SP_ME : SP_BOT) * dt; if (e.vx || e.vy) { const k = Math.exp(-dt * 22); e.vx *= k; e.vy *= k; if (Math.abs(e.vx) + Math.abs(e.vy) < 0.01) e.vx = e.vy = 0; }
          let n = 0; while (e.p >= 1 && e.alive && n++ < 3) { e.p -= 1; this.step(e); if (this.state !== 'run') return; }
        }
        const me = this.ents[0]; this.score = this.cnt[1]; this.peak = Math.max(this.peak, this.score); this.best = Math.max(this.best, this.peak);
        if (me.alive && this.cnt[1] >= N * N * WIN) { this.score = this.cnt[1]; this.best = Math.max(this.best, this.score); this.state = 'dead'; this.dead = 0; this.msg = 'Lawn Lord!'; try { JING('win'); } catch (_) {} }
        const tx = me.cx + 0.5 + me.dx * me.p + (me.vx || 0), ty = me.cy + 0.5 + me.dy * me.p + (me.vy || 0), k = Math.min(1, dt * 10);
        this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k;
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, me = this.ents[0], S = clamp(Math.min(w, h) / 13, 20, 52);
        const cam = this.cam || { x: N / 2, y: N / 2 };
        c.save(); c.beginPath(); c.rect(-this.ox, -this.oy, this.W, this.H); c.clip();
        c.fillStyle = '#5b3a1e'; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        c.translate(w / 2, h / 2); c.scale(S, S); c.translate(-cam.x, -cam.y);
        const vx = this.W / S / 2 + 2, vy = this.H / S / 2 + 2;
        const x0 = Math.max(0, Math.floor(cam.x - vx)), x1 = Math.min(N - 1, Math.ceil(cam.x + vx)), y0 = Math.max(0, Math.floor(cam.y - vy)), y1 = Math.min(N - 1, Math.ceil(cam.y + vy));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const q = y * N + x, o = this.owner[q], t = this.trailO[q];
          c.fillStyle = (x + y) & 1 ? '#b9e08a' : '#c4e996'; c.fillRect(x, y, 1.02, 1.02);
          if (o) {
            const cc = CC[o - 1]; c.fillStyle = ((x >> 1) + y) & 1 ? cc.base : cc.lite; c.fillRect(x, y, 1.02, 1.02);
            if (y + 1 >= N || this.owner[q + N] !== o) { c.fillStyle = cc.dark; c.fillRect(x, y + 0.82, 1.02, 0.2); }
          }
          if (t) { const cc = CC[t - 1]; c.fillStyle = cc.trail; c.globalAlpha = 0.9; c.fillRect(x + 0.12, y + 0.12, 0.76, 0.76); c.globalAlpha = 1; c.fillStyle = cc.dark; c.fillRect(x + 0.4, y + 0.4, 0.2, 0.2); }
        }
        c.strokeStyle = '#7a4d27'; c.lineWidth = 0.35; c.strokeRect(-0.17, -0.17, N + 0.34, N + 0.34);
        c.strokeStyle = '#e8c9a0'; c.lineWidth = 0.08; c.setLineDash([0.25, 0.25]); c.strokeRect(-0.17, -0.17, N + 0.34, N + 0.34); c.setLineDash([]);
        const heads = this.ents.filter(e => e.alive).sort((a, b) => a.id - b.id);
        for (const e of heads) {
          const x = e.cx + 0.5 + e.dx * e.p + (e.vx || 0), y = e.cy + 0.5 + e.dy * e.p + (e.vy || 0), cc = CC[e.id - 1];
          c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, y + 0.34, 0.4, 0.17, 0, 0, TAU); c.fill();
          c.fillStyle = cc.dark; rr(c, x - 0.42, y - 0.36, 0.84, 0.78, 0.2); c.fill();
          c.fillStyle = e.id === 1 ? '#ffffff' : cc.base; rr(c, x - 0.36, y - 0.42, 0.72, 0.7, 0.2); c.fill();
          c.fillStyle = '#1b1b1b'; const ex = e.dx * 0.07, ey = e.dy * 0.05;
          c.beginPath(); c.arc(x - 0.14 + ex, y - 0.12 + ey, 0.075, 0, TAU); c.arc(x + 0.14 + ex, y - 0.12 + ey, 0.075, 0, TAU); c.fill();
          if (e.id === 1) { c.fillStyle = cc.base; c.beginPath(); c.arc(x, y - 0.3, 0.3, Math.PI, TAU); c.fill(); }
        }
        c.restore();
        for (const e of heads) { if (e.id === 1) continue; const sx = w / 2 + (e.cx + 0.5 + e.dx * e.p - cam.x) * S, sy = h / 2 + (e.cy + 0.5 + e.dy * e.p - cam.y) * S; if (sx > 0 && sx < w && sy > 0 && sy < h) txt(c, e.name, sx, sy - S * 0.78, clamp(S * 0.42, 9, 15), '#2a2a2a', 'center', MONO); }
        const tot = N * N, pct = v => (Math.round(v / tot * 1000) / 10) + '%';
        c.fillStyle = 'rgba(255,251,234,.8)'; rr(c, 6, 8, 118, 50, 10); c.fill(); rr(c, w - 128, 8, 122, 72, 10); c.fill();
        txt(c, 'LAND ' + pct(this.cnt[1]), 14, 24, 14, '#12351a', 'left');
        const lb = this.ents.map(e => ({ n: e.id === 1 ? 'you' : e.name, v: this.cnt[e.id], id: e.id })).sort((a, b) => b.v - a.v).slice(0, 4);
        lb.forEach((r, i) => { const yy = 24 + i * 15; c.fillStyle = CC[r.id - 1].base; c.fillRect(w - 118, yy - 5, 9, 9); txt(c, r.n.slice(0, 11), w - 104, yy, 10, '#12351a', 'left', MONO); txt(c, pct(r.v), w - 10, yy, 10, '#12351a', 'right', MONO); });
        txt(c, 'MOWED ' + this.kills, 14, 42, 10, '#12351a', 'left', MONO);
        drawFloats(c, this); flashFx(c, this);
        if (this.state === 'ready') endVeil(this);
        else if (this.state === 'dead') { if (this.msg === 'Lawn Lord!') { c.fillStyle = sk.veil; c.fillRect(-this.ox, -this.oy, this.W, this.H); txt(c, 'Lawn Lord!', w / 2, h / 2 - 18, 30, sk.vfg, 'center'); txt(c, 'You own ' + pct(this.cnt[1]) + ' of the lawn. Tap to retry.', w / 2, h / 2 + 18, 12, sk.vfg, 'center', MONO); } else endVeil(this); }
      }
    }, MIX);
  }

  skin('lawn', {
    bg: ['#bfe58f', '#8fcf6a'], pat: 'none', fg: '#12351a', dim: '#3f7a3a', panel: '#fffbea', pfg: '#12351a',
    line: '#12351a', lw: 0, r: 16, pal: ['#ff4f6d', '#2f8bff', '#ffb300', '#a45cf0'], good: '#1f9d4a', bad: '#e8344f',
    font: '"Baloo 2","Fredoka",ui-rounded,sans-serif', fw: 800, fs: 1.05, mono: '"Baloo 2","Fredoka",ui-rounded,sans-serif', mw: 700, ms: 0.9,
    veil: 'rgba(24,60,28,.62)', vfg: '#ffffff',
    slide: '#2f7a3a', sbgc: '#2f7a3a', sfg: '#ffffff', sdim: '#d6f2c8', stag: '#ffd84d', tsize: 28, tfw: 800, tls: '0',
    frame: 'border:5px solid #fffbea;border-radius:22px;box-shadow:0 8px 0 #1d5a28,0 14px 22px rgba(10,40,16,.35)'
  });
  NEW_SLIDES.push(mk(makeLawn(SKINS.lawn), 'Lawn Lords', SKINS.lawn, 'Mow a loop around the grass to claim it. Cross another mower\'s trail and they are toast. Do not hit the fence. First to half the lawn wins.', '#lawn #io #territory #mowing', 12.4e9, 3.7e9, 1.5e9, 'lawn'));

