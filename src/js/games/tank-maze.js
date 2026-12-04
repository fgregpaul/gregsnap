  /* ===== Tank Maze: toy-tank missions with bouncing shells (inspired by toy-tank party minigames; original tanks, maps and art) ===== */
  function makeTanks(sk) {
    const KEY = 'tankmaze', MW = 14, MH = 20, TR = 0.36;
    const TYPES = {
      you:    { c: '#3a6ee8', d: '#2448a8', sp: 2.5, cd: 0.15, bs: 6.2, bn: 1, mx: 5, rot: 99, acc: 0 },
      brown:  { c: '#a06a3a', d: '#6e4524', sp: 0,   cd: 3.2, bs: 5.0, bn: 1, mx: 1, rot: 1.2, acc: 0.16, n: 'Rookie' },
      grey:   { c: '#8a909c', d: '#5a606c', sp: 1.0, cd: 2.2, bs: 5.4, bn: 1, mx: 1, rot: 1.8, acc: 0.1, n: 'Patrol' },
      teal:   { c: '#2fb3a6', d: '#1d766e', sp: 0.9, cd: 2.6, bs: 10.5, bn: 0, mx: 1, rot: 2.2, acc: 0.05, rk: 1, n: 'Rocket' },
      yellow: { c: '#e8c23a', d: '#a68820', sp: 1.7, cd: 2.4, bs: 5.4, bn: 1, mx: 1, rot: 2.0, acc: 0.1, mine: 1, n: 'Sapper' },
      red:    { c: '#e0483a', d: '#9a2a22', sp: 1.4, cd: 0.55, bs: 5.6, bn: 1, mx: 3, rot: 2.8, acc: 0.08, n: 'Burst' },
      green:  { c: '#4aa83a', d: '#2e6e22', sp: 0,   cd: 1.7, bs: 10, bn: 2, mx: 2, rot: 3.0, acc: 0.02, rk: 1, n: 'Sniper' },
      purple: { c: '#8a4ad6', d: '#5a2a96', sp: 2.3, cd: 0.9, bs: 6.2, bn: 1, mx: 4, rot: 3.2, acc: 0.05, dodge: 1, n: 'Ace' },
    };
    const PLAN = [['brown'], ['brown', 'brown'], ['grey', 'brown'], ['grey', 'grey'], ['teal', 'grey'], ['teal', 'teal', 'brown'], ['yellow', 'grey'], ['yellow', 'yellow', 'brown'], ['red', 'teal'], ['green', 'grey', 'grey'],
      ['red', 'red'], ['purple', 'grey'], ['green', 'green', 'teal'], ['purple', 'yellow', 'red'], ['red', 'red', 'green', 'teal']];
    const ORDER = ['brown', 'grey', 'teal', 'yellow', 'red', 'green', 'purple'];
    const F = (s, wt) => QG.F(s, '"Lilita One","Arial Black",sans-serif', wt || 400), M = s => QG.F(s, 'Figtree,system-ui,sans-serif', 800);
    const sv = QG.load(KEY, { best: 0, mis: 1 });
    const angD = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
    return Object.assign({
      sk, hold: true, title: 'Tank Maze', how: 'Drag the left side to drive, tap the right side to fire (shells bounce once). MINE button lays a mine. Desktop: WASD, mouse, click, Space. Clear every mission.', fsAspect: 0.72,
      state: 'ready', score: 0, best: sv.best, dead: 0, shake: 0, flash: 0, floats: [], rec: sv,
      map: null, mis: 1, lives: 3, tanks: [], shells: [], mines: [], booms: [], marks: [], puffs: [], banner: null, endT: -1, cd: 0, stick: null, aim: null, keys: new Set(), mouse: null, t: 0, touch: (() => { try { return matchMedia('(pointer:coarse)').matches; } catch (_) { return false; } })(),
      layout() {
        const ctl = this.touch ? 66 : 0; this.ts = Math.max(10, Math.floor(Math.min(this.w / MW, (this.h - 56 - ctl) / MH)));
        this.ax = Math.round((this.w - this.ts * MW) / 2); this.ay = 50 + Math.max(0, Math.floor((this.h - 56 - ctl - this.ts * MH) / 2));
        this.mb = { x: this.w - 40, y: this.h - 34, r: 28 };
      },
      reset() { this.score = 0; this.lives = 3; this.mis = 1; this.floats = []; this.startMission(); },
      enter() { if (this.state !== 'run') { this.reset(); this.state = 'ready'; } },
      T(x, y) { return x < 0 || y < 0 || x >= MW || y >= MH ? 1 : this.map[y * MW + x]; },
      solidT(x, y) { return this.T(x, y) > 0; },
      solidB(x, y) { const v = this.T(x, y); return v === 1 || v === 2; },
      genMap(lvl) {
        for (let tries = 0; tries < 60; tries++) {
          const R = mulberry(lvl * 7919 + tries * 104729 + 17), m = new Uint8Array(MW * MH);
          const pieces = 9 + Math.floor(R() * 4) + Math.min(3, Math.floor(lvl / 4));
          for (let p = 0; p < pieces; p++) {
            const hor = R() < 0.5, len = 2 + Math.floor(R() * 3), x0 = Math.floor(R() * MW), y0 = 1 + Math.floor(R() * (MH / 2 - 1)), r = R(), v = r < 0.62 ? 1 : r < 0.84 ? 2 : 3;
            for (let k = 0; k < len; k++) { const x = x0 + (hor ? k : 0), y = y0 + (hor ? 0 : k); if (x < 0 || x >= MW || y >= MH / 2) continue; m[y * MW + x] = v; m[(MH - 1 - y) * MW + (MW - 1 - x)] = v; }
          }
          for (let y = 15; y < MH; y++) for (let x = 4; x < 10; x++) m[y * MW + x] = 0;
          for (let y = 0; y < 5; y++) for (let x = 4; x < 10; x++) m[y * MW + x] = 0;
          const start = 17 * MW + 6, seen = new Uint8Array(MW * MH), q = [start]; seen[start] = 1;
          for (let i = 0; i < q.length; i++) { const p = q[i], x = p % MW, y = (p / MW) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue; const j = ny * MW + nx; if (seen[j] || m[j]) continue; seen[j] = 1; q.push(j); } }
          let floor = 0; for (let i = 0; i < MW * MH; i++) if (!m[i]) floor++;
          if (q.length === floor) return m;
        }
        return new Uint8Array(MW * MH);
      },
      plan(lvl) {
        if (lvl <= PLAN.length) return PLAN[lvl - 1];
        const R = mulberry(lvl * 31 + 5), n = Math.min(7, 3 + Math.floor((lvl - PLAN.length) / 3)), out = [];
        for (let i = 0; i < n; i++) out.push(ORDER[Math.min(ORDER.length - 1, Math.floor(R() * Math.min(ORDER.length, 3 + lvl / 5)))]);
        return out;
      },
      mkTank(type, x, y, ang) { const T = TYPES[type]; return { type, T, x, y, a: ang, ta: ang, vx: 0, vy: 0, alive: true, cdT: rand(0.6, 1.4) * (type === 'you' ? 0 : 1), mines: 2, path: null, goal: null, plan: 0, sol: null, solT: rand(0, 0.3), dodge: null, mineT: rand(3, 6), tr: 0, bob: 0 }; },
      startMission() {
        this.map = this.genMap(this.mis);
        this.shells = []; this.mines = []; this.booms = []; this.marks = []; this.puffs = [];
        this.tanks = [this.mkTank('you', 7, 17.5, -Math.PI / 2)];
        const R = mulberry(this.mis * 13 + 1), spots = [];
        for (let y = 1; y < 8; y++) for (let x = 0; x < MW; x++) if (!this.map[y * MW + x]) spots.push([x + 0.5, y + 0.5]);
        for (const type of this.plan(this.mis)) {
          let s = null; for (let k = 0; k < 80; k++) { const c = spots[Math.floor(R() * spots.length)]; if (this.tanks.every(t => Math.hypot(t.x - c[0], t.y - c[1]) > 2.4)) { s = c; break; } }
          if (!s) s = spots[Math.floor(R() * spots.length)];
          this.tanks.push(this.mkTank(type, s[0], s[1], Math.PI / 2));
        }
        this.cd = 1.8; this.endT = -1;
        const kinds = {}; this.tanks.slice(1).forEach(t => { kinds[t.T.n] = (kinds[t.T.n] || 0) + 1; });
        this.banner = { t: 'MISSION ' + this.mis, s: Object.keys(kinds).map(k => kinds[k] + ' ' + k).join(' · '), life: 1.9 };
      },
      collide(t) {
        for (let it = 0; it < 2; it++) {
          for (let ty = Math.floor(t.y - TR); ty <= Math.floor(t.y + TR); ty++) for (let tx = Math.floor(t.x - TR); tx <= Math.floor(t.x + TR); tx++) {
            if (!this.solidT(tx, ty)) continue;
            const nx = clamp(t.x, tx, tx + 1), ny = clamp(t.y, ty, ty + 1), dx = t.x - nx, dy = t.y - ny, d = Math.hypot(dx, dy);
            if (d < TR) { if (d > 1e-5) { t.x += dx / d * (TR - d); t.y += dy / d * (TR - d); } else t.y += 0.01; }
          }
          for (const o of this.tanks) { if (o === t || !o.alive) continue; const dx = t.x - o.x, dy = t.y - o.y, d = Math.hypot(dx, dy); if (d < TR * 2 && d > 1e-5) { const p = (TR * 2 - d) / 2; t.x += dx / d * p; t.y += dy / d * p; if (o.T.sp > 0 && o.type !== 'you') { o.x -= dx / d * p; o.y -= dy / d * p; } } }
        }
      },
      drive(t, dx, dy, dt, spd) {
        const L = Math.hypot(dx, dy); if (L < 0.15) { t.vx = 0; t.vy = 0; return; }
        const want = Math.atan2(dy, dx); let e = angD(want, t.a), back = 1;
        if (Math.abs(e) > Math.PI / 2 + 0.2) { e = angD(want + Math.PI, t.a); back = -1; }
        const rs = 7 * dt; t.a += clamp(e, -rs, rs);
        const go = Math.abs(e) < 0.6 ? Math.cos(e) * Math.min(1, L) : 0, s = spd * go * back;
        const ox = t.x, oy = t.y; t.x += Math.cos(t.a) * s * dt; t.y += Math.sin(t.a) * s * dt; this.collide(t);
        t.vx = (t.x - ox) / dt; t.vy = (t.y - oy) / dt;
        const mv = Math.hypot(t.x - ox, t.y - oy); t.tr += mv; t.bob += mv;
        if (t.tr > 0.16) { t.tr = 0; this.marks.push({ x: t.x, y: t.y, a: t.a, t: 0 }); if (this.marks.length > 500) this.marks.shift(); }
      },
      fire(t, ang) {
        if (!t.alive || t.cdT > 0) return false;
        let n = 0; for (const s of this.shells) if (s.own === t) n++; if (n >= t.T.mx) return false;
        const a = ang + rand(-t.T.acc, t.T.acc), bx = t.x + Math.cos(a) * 0.55, by = t.y + Math.sin(a) * 0.55;
        if (this.solidB(Math.floor(bx), Math.floor(by))) { this.puffs.push({ x: bx, y: by, t: 0 }); t.cdT = t.T.cd; return false; }
        this.shells.push({ x: bx, y: by, vx: Math.cos(a) * t.T.bs, vy: Math.sin(a) * t.T.bs, bn: t.T.bn, own: t, rk: t.T.rk, age: 0, trail: [] });
        t.cdT = t.T.cd; t.ta = ang;
        if (t.type === 'you') { sfx(220, 0.07, 0.06, 'square'); try { NOISE(0.08, 0.08, 2000, 'bandpass'); } catch (_) {} } else sfx(t.T.rk ? 320 : 180, 0.07, 0.035, 'square');
        return true;
      },
      layMine(t) { if (!t.alive || t.mines <= 0 || this.mines.some(m => Math.hypot(m.x - t.x, m.y - t.y) < 0.8)) return; t.mines--; this.mines.push({ x: t.x, y: t.y, own: t, t: 0, arm: 0.6 }); sfx(400, 0.05, 0.04, 'triangle'); },
      boom(x, y, r) {
        this.booms.push({ x, y, t: 0, r }); this.shake = Math.min(1.2, this.shake + 0.6); sfx(70, 0.5, 0.09, 'sawtooth'); try { NOISE(0.6, 0.18, 700, 'lowpass'); } catch (_) {} buzz(40);
        for (let ty = Math.floor(y - r); ty <= Math.floor(y + r); ty++) for (let tx = Math.floor(x - r); tx <= Math.floor(x + r); tx++) if (this.T(tx, ty) === 2 && Math.hypot(tx + 0.5 - x, ty + 0.5 - y) < r + 0.3) { this.map[ty * MW + tx] = 0; for (let k = 0; k < 6; k++) this.puffs.push({ x: tx + rand(0, 1), y: ty + rand(0, 1), t: 0, c: '#c89a5a' }); }
        for (const t of this.tanks) if (t.alive && Math.hypot(t.x - x, t.y - y) < r + TR * 0.5) this.killTank(t);
        for (const s of this.shells) if (Math.hypot(s.x - x, s.y - y) < r) s.dead = true;
        for (const m of this.mines) if (!m.dead && Math.hypot(m.x - x, m.y - y) < r) { m.dead = true; this.boom(m.x, m.y, 1.5); }
      },
      killTank(t) {
        if (!t.alive) return; t.alive = false; this.booms.push({ x: t.x, y: t.y, t: 0, r: 0.9, tank: 1 }); this.marks.push({ x: t.x, y: t.y, a: 0, t: 0, x2: 1, c: t.T.d });
        if (t.type === 'you') { this.flash = 0.6; this.shake = 1.2; buzz(120); sfx(90, 0.6, 0.08, 'sawtooth'); }
        else { this.score++; this.floats.push({ t: '+1', x: this.ax + t.x * this.ts, y: this.ay + t.y * this.ts, age: 0, c: 'good' }); sfx(140, 0.3, 0.07, 'sawtooth'); try { NOISE(0.4, 0.14, 900, 'lowpass'); } catch (_) {} }
      },
      sim(x0, y0, ang, bn, tx, ty, self) {
        let x = x0 + Math.cos(ang) * 0.55, y = y0 + Math.sin(ang) * 0.55, vx = Math.cos(ang) * 0.1, vy = Math.sin(ang) * 0.1;
        if (this.solidB(Math.floor(x), Math.floor(y))) return -1;
        for (let i = 0; i < 260; i++) {
          const nx = x + vx; if (this.solidB(Math.floor(nx), Math.floor(y))) { vx = -vx; bn--; } else x = nx;
          const ny = y + vy; if (this.solidB(Math.floor(x), Math.floor(ny))) { vy = -vy; bn--; } else y = ny;
          if (bn < 0) return -1;
          if ((x - tx) * (x - tx) + (y - ty) * (y - ty) < 0.2) return i;
          for (const o of this.tanks) { if (!o.alive || o.type === 'you' || (o.x === tx && o.y === ty)) continue; if (o === self && i < 10) continue; if ((x - o.x) * (x - o.x) + (y - o.y) * (y - o.y) < 0.36) return -1; }
        }
        return -1;
      },
      path(t, gx, gy) {
        const sx = Math.floor(t.x), sy = Math.floor(t.y), N = MW * MH, prev = new Int16Array(N).fill(-1), st = sy * MW + sx, goal = gy * MW + gx, q = [st]; prev[st] = st;
        const bad = j => { const x = j % MW + 0.5, y = ((j / MW) | 0) + 0.5; return this.mines.some(m => Math.hypot(m.x - x, m.y - y) < 1.7); };
        for (let i = 0; i < q.length; i++) { const p = q[i]; if (p === goal) break; const x = p % MW, y = (p / MW) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (this.solidT(nx, ny)) continue; const j = ny * MW + nx; if (prev[j] >= 0 || (j !== goal && bad(j))) continue; prev[j] = p; q.push(j); } }
        if (prev[goal] < 0) return null;
        const out = []; for (let p = goal; p !== st; p = prev[p]) out.push([p % MW + 0.5, ((p / MW) | 0) + 0.5]); return out.reverse();
      },
      ai(t, dt) {
        const P = this.tanks[0], T = t.T;
        t.solT -= dt;
        if (t.solT <= 0 && P.alive) {
          t.solT = 0.18 + Math.random() * 0.12;
          const d = Math.hypot(P.x - t.x, P.y - t.y), lead = d / T.bs * 0.7, tx = P.x + P.vx * lead, ty = P.y + P.vy * lead;
          const direct = Math.atan2(ty - t.y, tx - t.x); let best = null, bl = 1e9;
          const cands = [direct, t.ta]; for (let k = 0; k < 44; k++) cands.push(k * TAU / 44 + rand(-0.03, 0.03)); for (let k = -3; k <= 3; k++) cands.push(t.ta + k * 0.04);
          for (const a of cands) { const L = this.sim(t.x, t.y, a, T.bn, tx, ty, t); if (L >= 0 && L < bl) { bl = L; best = a; } }
          t.sol = best;
        }
        const aimAt = t.sol != null ? t.sol : P.alive ? Math.atan2(P.y - t.y, P.x - t.x) + Math.sin(this.t * 0.7 + t.x) * 0.6 : t.ta;
        const e = angD(aimAt, t.ta), rs = T.rot * dt; t.ta += clamp(e, -rs, rs);
        if (t.sol != null && Math.abs(angD(t.sol, t.ta)) < 0.05 && t.cdT <= 0 && P.alive) { if (this.sim(t.x, t.y, t.ta, T.bn, P.x, P.y, t) >= 0 || Math.random() < 0.5) this.fire(t, t.ta); }
        if (T.sp <= 0) return;
        if (T.mine) { t.mineT -= dt; if (t.mineT <= 0) { t.mineT = rand(5, 9); if (!this.mines.some(m => m.own === t)) { this.layMine(t); t.mines = 2; t.goal = null; t.plan = 0; } } }
        let thr = null;
        for (const s of this.shells) { if (s.own === t && s.age < 0.3) continue; const rx = t.x - s.x, ry = t.y - s.y, v2 = s.vx * s.vx + s.vy * s.vy, tc = (rx * s.vx + ry * s.vy) / v2; if (tc < 0 || tc > 0.9) continue; const cx = s.x + s.vx * tc - t.x, cy = s.y + s.vy * tc - t.y; if (cx * cx + cy * cy < 0.7) { thr = { s, cx, cy }; break; } }
        if (thr && Math.random() < (T.dodge ? 0.9 : 0.35) * 60 * dt + (t.dodge ? 1 : 0)) { const s = thr.s, L = Math.hypot(s.vx, s.vy); let px = -s.vy / L, py = s.vx / L; if (px * -thr.cx + py * -thr.cy < 0) { px = -px; py = -py; } t.dodge = { x: px, y: py, t: 0.35 }; }
        if (t.dodge) { t.dodge.t -= dt; this.drive(t, t.dodge.x, t.dodge.y, dt, T.sp * 1.15); if (t.dodge.t <= 0) t.dodge = null; return; }
        t.plan -= dt;
        if (!t.path || !t.path.length || t.plan <= 0) {
          t.plan = rand(2.5, 4.5); let g = null;
          for (let k = 0; k < 30; k++) { const gx = Math.floor(rand(0, MW)), gy = Math.floor(rand(0, MH)); if (this.solidT(gx, gy)) continue; const d = Math.hypot(gx + 0.5 - P.x, gy + 0.5 - P.y); if (d > 3 && d < 8.5) { g = [gx, gy]; break; } }
          t.path = g ? this.path(t, g[0], g[1]) : null;
        }
        if (t.path && t.path.length) { const [nx, ny] = t.path[0]; const dx = nx - t.x, dy = ny - t.y; if (Math.hypot(dx, dy) < 0.25) t.path.shift(); else this.drive(t, dx, dy, dt, T.sp); }
        else { t.vx = 0; t.vy = 0; }
      },
      toWorld(p) { return [(p[0] - this.ax) / this.ts, (p[1] - this.ay) / this.ts]; },
      bind(cv) {
        const pos = e => ptrPos(cv, e);
        cv.addEventListener('pointerdown', e => {
          if (e.pointerType === 'touch' && !this.touch) { this.touch = true; this.layout(); }
          if (this.kick()) return; if (this.state !== 'run') return;
          const p = pos(e), P = this.tanks[0];
          if (this.touch || e.pointerType === 'touch') {
            if (Math.hypot(p[0] - this.mb.x, p[1] - this.mb.y) < this.mb.r * 1.3) { this.layMine(P); return; }
            if (p[0] < this.w * 0.45 && !this.stick) { this.stick = { id: e.pointerId, cx: p[0], cy: p[1], x: p[0], y: p[1] }; return; }
            const wp = this.toWorld(p); this.aim = { id: e.pointerId, x: wp[0], y: wp[1], t: 0 }; P.ta = Math.atan2(wp[1] - P.y, wp[0] - P.x);
          } else { const wp = this.toWorld(p); this.mouse = wp; P.ta = Math.atan2(wp[1] - P.y, wp[0] - P.x); this.fire(P, P.ta); }
        });
        cv.addEventListener('pointermove', e => {
          const p = pos(e);
          if (this.stick && this.stick.id === e.pointerId) { const s = this.stick; s.x = p[0]; s.y = p[1]; const dx = p[0] - s.cx, dy = p[1] - s.cy, L = Math.hypot(dx, dy); if (L > 46) { s.cx = p[0] - dx / L * 46; s.cy = p[1] - dy / L * 46; } return; }
          if (this.aim && this.aim.id === e.pointerId) { const wp = this.toWorld(p); this.aim.x = wp[0]; this.aim.y = wp[1]; return; }
          if (e.pointerType !== 'touch') this.mouse = this.toWorld(p);
        });
        const up = e => {
          if (this.stick && this.stick.id === e.pointerId) this.stick = null;
          if (this.aim && this.aim.id === e.pointerId) { const P = this.tanks[0]; P.ta = Math.atan2(this.aim.y - P.y, this.aim.x - P.x); if (this.state === 'run' && this.cd <= 0) this.fire(P, P.ta); this.aim = null; }
        };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { if (this.stick && this.stick.id === e.pointerId) this.stick = null; if (this.aim && this.aim.id === e.pointerId) this.aim = null; });
      },
      key(e) {
        const dn = e.type === 'keydown', C = e.code;
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(C)) { if (dn) { this.keys.add(C); this.kick(); } else this.keys.delete(C); return true; }
        if (C === 'Space' || C === 'KeyE' || C === 'KeyQ') { if (dn && !e.repeat && !this.kick()) this.layMine(this.tanks[0]); return true; }
        if (C === 'Enter') { if (dn && !this.kick() && this.mouse) this.fire(this.tanks[0], this.tanks[0].ta); return true; }
        return false;
      },
      tick(dt) {
        this.decay(dt); dt = Math.min(dt, 0.04); this.t += dt;
        for (const m of this.marks) m.t += dt; if (this.marks.length && this.marks[0].t > 7 && !this.marks[0].x2) this.marks.shift();
        for (const b of this.booms) b.t += dt; this.booms = this.booms.filter(b => b.t < 0.8);
        for (const p of this.puffs) p.t += dt; this.puffs = this.puffs.filter(p => p.t < 0.6);
        if (this.banner) { this.banner.life -= dt; if (this.banner.life <= 0) this.banner = null; }
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        if (this.cd > 0) { this.cd -= dt; return; }
        const P = this.tanks[0];
        for (const t of this.tanks) t.cdT = Math.max(0, t.cdT - dt);
        if (P.alive) {
          let dx = 0, dy = 0; const K = this.keys;
          if (K.has('KeyA') || K.has('ArrowLeft')) dx--; if (K.has('KeyD') || K.has('ArrowRight')) dx++; if (K.has('KeyW') || K.has('ArrowUp')) dy--; if (K.has('KeyS') || K.has('ArrowDown')) dy++;
          if (this.stick) { const s = this.stick; dx = (s.x - s.cx) / 40; dy = (s.y - s.cy) / 40; }
          this.drive(P, dx, dy, dt, P.T.sp);
          if (this.aim) P.ta = Math.atan2(this.aim.y - P.y, this.aim.x - P.x); else if (this.mouse) P.ta = Math.atan2(this.mouse[1] - P.y, this.mouse[0] - P.x);
        }
        for (const t of this.tanks) if (t.alive && t.type !== 'you') this.ai(t, dt);
        for (const s of this.shells) {
          s.age += dt; const sp = Math.hypot(s.vx, s.vy), n = Math.max(1, Math.ceil(sp * dt / 0.05)), h = dt / n;
          for (let i = 0; i < n && !s.dead; i++) {
            const nx = s.x + s.vx * h; if (this.solidB(Math.floor(nx), Math.floor(s.y))) { s.vx = -s.vx; s.bn--; if (s.bn >= 0) sfx(900, 0.03, 0.025, 'triangle'); } else s.x = nx;
            const ny = s.y + s.vy * h; if (this.solidB(Math.floor(s.x), Math.floor(ny))) { s.vy = -s.vy; s.bn--; if (s.bn >= 0) sfx(900, 0.03, 0.025, 'triangle'); } else s.y = ny;
            if (s.bn < 0) { s.dead = true; this.puffs.push({ x: s.x, y: s.y, t: 0 }); break; }
            for (const t of this.tanks) { if (!t.alive || (t === s.own && s.age < 0.12)) continue; if (Math.hypot(t.x - s.x, t.y - s.y) < TR + 0.05) { s.dead = true; this.killTank(t); this.puffs.push({ x: s.x, y: s.y, t: 0 }); break; } }
            for (const m of this.mines) if (!m.dead && Math.hypot(m.x - s.x, m.y - s.y) < 0.3) { s.dead = true; m.dead = true; this.boom(m.x, m.y, 1.5); }
          }
          s.trail.push([s.x, s.y]); if (s.trail.length > 8) s.trail.shift();
        }
        for (let i = 0; i < this.shells.length; i++) for (let j = i + 1; j < this.shells.length; j++) { const a = this.shells[i], b = this.shells[j]; if (!a.dead && !b.dead && Math.hypot(a.x - b.x, a.y - b.y) < 0.22) { a.dead = b.dead = true; this.puffs.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, t: 0 }); sfx(1200, 0.04, 0.03, 'square'); } }
        this.shells = this.shells.filter(s => !s.dead);
        for (const m of this.mines) {
          if (m.dead) continue; m.t += dt;
          const near = this.tanks.some(t => t.alive && Math.hypot(t.x - m.x, t.y - m.y) < 0.95 && (t !== m.own || m.t > 3) && m.t > m.arm);
          if (m.t > 10 || near) { m.dead = true; this.boom(m.x, m.y, 1.5); }
        }
        this.mines = this.mines.filter(m => !m.dead);
        if (this.endT < 0) { if (!P.alive) this.endT = 1.6; else if (this.tanks.every(t => t.type === 'you' || !t.alive)) { this.endT = 1.6; this.banner = { t: 'MISSION CLEAR!', s: '', life: 1.6 }; JING('win', this); } }
        if (this.endT >= 0) {
          this.endT -= dt;
          if (this.endT < 0) {
            if (P.alive) { this.mis++; if (this.mis % 5 === 1) { this.lives++; this.floats.push({ t: 'EXTRA TANK!', x: this.w / 2, y: this.h * 0.45, age: 0, c: 'good' }); } this.rec.mis = Math.max(this.rec.mis, this.mis); this.startMission(); }
            else { this.lives--; if (this.lives <= 0) { this.best = Math.max(this.best, this.score); this.rec.best = this.best; QG.save(KEY, this.rec); this.finish(); this.msg = 'Mission ' + this.mis + ' failed.'; return; } this.startMission(); this.banner.s = this.lives + (this.lives === 1 ? ' tank left' : ' tanks left'); }
            this.best = Math.max(this.best, this.score); this.rec.best = this.best; QG.save(KEY, this.rec);
          }
        }
      },
      drawTank(c, t) {
        const ts = this.ts, x = this.ax + t.x * ts, y = this.ay + t.y * ts, T = t.T, s = ts * 0.4;
        c.save(); c.translate(x, y);
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(s * 0.15, s * 0.25, s * 1.05, s * 0.95, 0, 0, TAU); c.fill();
        c.save(); c.rotate(t.a);
        c.fillStyle = '#2a2a30'; QG.rr(c, -s, -s * 0.95, s * 2, s * 0.42, s * 0.12); c.fill(); QG.rr(c, -s, s * 0.53, s * 2, s * 0.42, s * 0.12); c.fill();
        c.fillStyle = '#55555f'; const off = (t.bob * 6) % 1; for (let k = 0; k < 6; k++) { const xx = -s + ((k + off) / 6) * s * 2; c.fillRect(xx, -s * 0.95, s * 0.08, s * 0.42); c.fillRect(xx, s * 0.53, s * 0.08, s * 0.42); }
        c.fillStyle = T.d; QG.rr(c, -s * 0.85, -s * 0.62, s * 1.7, s * 1.24, s * 0.22); c.fill();
        c.fillStyle = T.c; QG.rr(c, -s * 0.8, -s * 0.6, s * 1.6, s * 1.1, s * 0.2); c.fill();
        c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-s * 0.6, -s * 0.5, s * 1.1, s * 0.14);
        c.restore();
        c.rotate(t.ta);
        c.fillStyle = T.d; c.fillRect(0, -s * 0.15, s * 1.25, s * 0.3); c.fillStyle = '#222'; c.fillRect(s * 1.12, -s * 0.18, s * 0.18, s * 0.36);
        c.fillStyle = T.d; c.beginPath(); c.arc(0, 0, s * 0.5, 0, TAU); c.fill(); c.fillStyle = T.c; c.beginPath(); c.arc(-s * 0.05, -s * 0.05, s * 0.42, 0, TAU); c.fill();
        if (t.type === 'you') { c.fillStyle = '#fff'; c.beginPath(); c.arc(-s * 0.05, -s * 0.05, s * 0.16, 0, TAU); c.fill(); }
        c.restore();
      },
      draw() {
        const c = this.ctx, w = this.w, ts = this.ts, ax = this.ax, ay = this.ay;
        c.fillStyle = '#3a2a1e'; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 5, rand(-1, 1) * this.shake * 5);
        c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(ax - 8, ay - 4, MW * ts + 16, MH * ts + 16);
        c.fillStyle = '#8a5a34'; c.fillRect(ax - 7, ay - 7, MW * ts + 14, MH * ts + 14);
        for (let y = 0; y < MH; y++) { c.fillStyle = y % 2 ? '#e3c28e' : '#ddba84'; c.fillRect(ax, ay + y * ts, MW * ts, ts); c.fillStyle = 'rgba(120,80,40,.18)'; c.fillRect(ax, ay + y * ts, MW * ts, 1); for (let k = 0; k < 3; k++) { const sx = ax + (((y * 37 + k * 131) % 97) / 97) * MW * ts; c.fillRect(sx, ay + y * ts, 1, ts); } }
        for (const m of this.marks) { const px = ax + m.x * ts, py = ay + m.y * ts; if (m.x2) { c.fillStyle = 'rgba(40,30,20,.35)'; c.beginPath(); c.arc(px, py, ts * 0.55, 0, TAU); c.fill(); continue; } c.globalAlpha = Math.max(0, 0.22 * (1 - m.t / 7)); c.save(); c.translate(px, py); c.rotate(m.a); c.fillStyle = '#5a3a20'; c.fillRect(-ts * 0.04, -ts * 0.36, ts * 0.08, ts * 0.14); c.fillRect(-ts * 0.04, ts * 0.22, ts * 0.08, ts * 0.14); c.restore(); } c.globalAlpha = 1;
        for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (this.map[y * MW + x] === 3) { const px = ax + (x + 0.5) * ts, py = ay + (y + 0.5) * ts; c.fillStyle = '#5a4030'; c.beginPath(); c.arc(px, py, ts * 0.46, 0, TAU); c.fill(); c.fillStyle = '#1a120c'; c.beginPath(); c.arc(px, py + ts * 0.04, ts * 0.38, 0, TAU); c.fill(); }
        for (const m of this.mines) { const px = ax + m.x * ts, py = ay + m.y * ts, bl = m.t > 7 ? Math.sin(m.t * 30) > 0 : Math.sin(m.t * 6) > 0.6; c.fillStyle = '#e8d04a'; c.beginPath(); c.arc(px, py, ts * 0.26, 0, TAU); c.fill(); c.fillStyle = '#333'; c.beginPath(); c.arc(px, py, ts * 0.18, 0, TAU); c.fill(); c.fillStyle = bl ? '#ff3a2a' : '#701a14'; c.beginPath(); c.arc(px, py, ts * 0.08, 0, TAU); c.fill(); }
        for (const t of this.tanks) if (t.alive) this.drawTank(c, t);
        for (const s of this.shells) {
          for (let i = 0; i < s.trail.length; i++) { c.globalAlpha = i / s.trail.length * 0.5; c.fillStyle = s.rk ? '#ff8a3d' : '#ffffff'; c.beginPath(); c.arc(ax + s.trail[i][0] * ts, ay + s.trail[i][1] * ts, ts * 0.06, 0, TAU); c.fill(); } c.globalAlpha = 1;
          c.save(); c.translate(ax + s.x * ts, ay + s.y * ts); c.rotate(Math.atan2(s.vy, s.vx)); c.fillStyle = s.rk ? '#e0483a' : '#f4f1ea'; QG.rr(c, -ts * 0.14, -ts * 0.07, ts * 0.26, ts * 0.14, ts * 0.07); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 1; c.stroke(); c.restore();
        }
        for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
          const v = this.map[y * MW + x]; if (v !== 1 && v !== 2) continue;
          const px = ax + x * ts, py = ay + y * ts, hh = ts * 0.22;
          c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(px + ts * 0.15, py + ts * 0.1, ts, ts);
          c.fillStyle = v === 1 ? '#6a7a9a' : '#a8743e'; c.fillRect(px, py - hh + ts, ts, hh);
          c.fillStyle = v === 1 ? '#9aaccf' : '#d6a466'; c.fillRect(px, py - hh, ts, ts);
          if (v === 2) { c.fillStyle = 'rgba(110,70,30,.5)'; for (let k = 0; k < 5; k++) c.fillRect(px + ((k * 7 + x * 3) % 10) / 10 * ts * 0.8 + ts * 0.08, py - hh + ((k * 5 + y * 7) % 10) / 10 * ts * 0.8 + ts * 0.08, 2, 2); }
          else { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; c.strokeRect(px + 2.5, py - hh + 2.5, ts - 5, ts - 5); }
        }
        for (const p of this.puffs) { c.globalAlpha = Math.max(0, 1 - p.t / 0.6); c.fillStyle = p.c || '#fff'; c.beginPath(); c.arc(ax + p.x * ts, ay + p.y * ts, ts * (0.1 + p.t * 0.5), 0, TAU); c.fill(); } c.globalAlpha = 1;
        for (const b of this.booms) { const r = b.r * ts * (0.4 + b.t * 1.2), a = Math.max(0, 1 - b.t / 0.8); c.globalAlpha = a; c.fillStyle = '#ff7a2a'; c.beginPath(); c.arc(ax + b.x * ts, ay + b.y * ts, r, 0, TAU); c.fill(); c.fillStyle = '#ffe14a'; c.beginPath(); c.arc(ax + b.x * ts, ay + b.y * ts, r * 0.6, 0, TAU); c.fill(); c.globalAlpha = a * 0.5; c.fillStyle = '#555'; c.beginPath(); c.arc(ax + b.x * ts + r * 0.4, ay + b.y * ts - r * 0.5, r * 0.5, 0, TAU); c.fill(); } c.globalAlpha = 1;
        const P = this.tanks[0];
        if (P && P.alive && this.state === 'run' && (this.aim || this.mouse)) {
          let x = P.x + Math.cos(P.ta) * 0.55, y = P.y + Math.sin(P.ta) * 0.55, vx = Math.cos(P.ta) * 0.1, vy = Math.sin(P.ta) * 0.1, bn = 1;
          c.fillStyle = 'rgba(255,255,255,.75)';
          for (let i = 0; i < 90; i++) { const nx = x + vx; if (this.solidB(Math.floor(nx), Math.floor(y))) { vx = -vx; bn--; } else x = nx; const ny = y + vy; if (this.solidB(Math.floor(x), Math.floor(ny))) { vy = -vy; bn--; } else y = ny; if (bn < 0) break; if (i % 3 === 0) { c.beginPath(); c.arc(ax + x * ts, ay + y * ts, Math.max(1.2, ts * 0.05), 0, TAU); c.fill(); } }
        }
        c.restore();
        QG.T(c, 'MISSION ' + this.mis, 14, 22, F(17), '#ffe9c4', 'left');
        for (let i = 0; i < Math.min(this.lives, 8); i++) { c.fillStyle = '#3a6ee8'; QG.rr(c, 16 + i * 18, 36, 13, 9, 2); c.fill(); c.fillRect(22 + i * 18, 39, 9, 3); }
        QG.T(c, String(this.score), w - 14, 24, F(22), '#fff', 'right'); QG.T(c, 'BEST ' + this.best, w - 14, 42, M(10), 'rgba(255,233,196,.7)', 'right');
        const left = this.tanks.filter(t => t.type !== 'you' && t.alive).length; QG.T(c, left + ' enemy ' + (left === 1 ? 'tank' : 'tanks'), w / 2, 30, M(12), '#ffe9c4');
        if (this.state === 'run' && this.touch) {
          const B = this.mb; c.fillStyle = P && P.mines > 0 ? 'rgba(232,208,74,.85)' : 'rgba(120,110,90,.5)'; c.beginPath(); c.arc(B.x, B.y, B.r, 0, TAU); c.fill(); c.strokeStyle = '#3a2a1e'; c.lineWidth = 3; c.stroke(); QG.T(c, 'MINE', B.x, B.y - 3, M(11), '#3a2a1e'); QG.T(c, String(P ? P.mines : 0), B.x, B.y + 11, M(11), '#3a2a1e');
          if (this.stick) { const s = this.stick; c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.beginPath(); c.arc(s.cx, s.cy, 46, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(s.cx + clamp(s.x - s.cx, -46, 46), s.cy + clamp(s.y - s.cy, -46, 46), 18, 0, TAU); c.fill(); }
        }
        if (this.banner && this.state === 'run') { const b = this.banner; c.globalAlpha = Math.min(1, b.life * 3); c.fillStyle = 'rgba(40,24,12,.82)'; QG.rr(c, w / 2 - 150, this.h * 0.4 - 44, 300, b.s ? 88 : 64, 16); c.fill(); QG.T(c, b.t, w / 2, this.h * 0.4 - 12 + (b.s ? 0 : 8), F(28), '#ffe14a'); if (b.s) QG.T(c, b.s, w / 2, this.h * 0.4 + 22, M(12), '#fff'); c.globalAlpha = 1; }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('tankmaze', { bg: ['#3a2a1e', '#2a1e14'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#ffe9c4', dim: '#c8a880', panel: '#3a2a1e', pfg: '#ffe9c4', dark: true, line: '#ffe14a', lw: 0, r: 14, pal: ['#3a6ee8', '#e0483a', '#2fb3a6', '#e8c23a'], good: '#ffe14a', bad: '#e0483a', font: '"Lilita One","Arial Black",sans-serif', fw: 400, fs: 1, mono: '"Figtree",system-ui,sans-serif', mw: 800, ms: 1, veil: 'rgba(42,30,20,.8)', vfg: '#ffe9c4', slide: '#2a1e14', sbgc: '#2a1e14', sfg: '#ffe9c4', sdim: '#c8a880', stag: '#ffe14a', tsize: 28, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeTanks(SKINS.tankmaze), 'Tank Maze', SKINS.tankmaze, 'Little toy tanks on a wooden table. Your shells bounce off walls, so do theirs. Rookies, rocket tanks, mine layers, snipers that bank shots off two walls. How many missions can you clear?', '#tanks #toys #strategy', 13.1e9, 2.9e9, 1.8e9, 'tanks'));
