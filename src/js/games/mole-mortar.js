  /* ----- Mole Mortar: turn-based artillery, 3 moles a side on a destructible island (inspired by worm-artillery games).
     Vs computer (3 levels) or online 1v1 (turnMP). The island comes from a seed and every step of the world sim is fixed 1/120 s
     with + - * / and sqrt only, so a turn = { u, x (where it walked to), k: 'fire'|'pass', vx, vy, wp } plays out the same everywhere. ----- */
  function makeMortar(sk) {
    const KEY = 'molemortar', WW = 1000, WH = 640, WL = 600, UR = 9, G = 520, DT = 1 / 120, VS = 560, WALK = 110, WS = 46, TURN = 30;
    const NM = [['Digger', 'Pip', 'Burrow'], ['Mossy', 'Clod', 'Nib']], TC = ['#e4473b', '#3b7be4'], TL = ['#ff8a7a', '#8ab4ff'];
    const WP = [{ n: 'BAZOOKA', r: 40, d: 46, wind: 1 }, { n: 'GRENADE', r: 46, d: 52, wind: 0 }], LV = ['EASY', 'NORMAL', 'HARD'];
    const sv = QG.load(KEY, { wins: 0, lvl: 1 });
    const FN = s => QG.F(s, '"Lilita One","Titan One",sans-serif', 400), UI = (s, wt) => QG.F(s, 'Nunito,sans-serif', wt || 800);
    const NC = WW / 2 + 1;
    return ffMP(Object.assign({
      sk, hold: true, title: 'Mole Mortar', how: 'Walk with the arrows, then drag from your mole to aim and let go to fire. Watch the wind. Last team standing wins.', fsAspect: 1.2,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      HT: null, U: [], projs: [], fx: [], tt: 0, ui: [0, 0], cu: null, phase: 'aim', moving: false, wind: 0, turnNo: 0, still: 0, walk0: 0, timer: TURN, seed: 1, acc: 0,
      wpn: 0, aimV: null, walkDir: 0, camX: 0, camY: 0, think: 0, wins: sv.wins | 0, lvl: sv.lvl >= 0 && sv.lvl <= 2 ? sv.lvl | 0 : 1, over: false,
      geom() { const w = this.w, h = this.h; this.sc = Math.max(w / WW, Math.min(w / 430, h / 680)); this.vw = w / this.sc; this.vh = h / this.sc; this.bL = { x: 10, y: h - 62, w: 58, h: 52 }; this.bR = { x: 74, y: h - 62, w: 58, h: 52 }; this.bW = { x: w - 124, y: h - 62, w: 114, h: 52 }; },
      layout() { this.geom(); },
      top(x) { const f = x / 2; if (f <= 0) return this.HT[0]; if (f >= NC - 1) return this.HT[NC - 1]; const i = Math.floor(f), k = f - i; return this.HT[i] + (this.HT[i + 1] - this.HT[i]) * k; },
      gen(seed) {
        const R = mulberry(seed), cp = []; for (let i = 0; i <= 10; i++) cp.push(300 + R() * 210); cp[0] = 640; cp[10] = 640; cp[5] = Math.min(cp[5], 420 + R() * 120);
        const bump = []; for (let i = 0; i <= 40; i++) bump.push((R() - 0.5) * 34);
        const H = new Float64Array(NC);
        for (let i = 0; i < NC; i++) { const x = i * 2, f = x / 100, j = Math.min(9, Math.floor(f)), t = f - j, s = t * t * (3 - 2 * t), g = x / 25, jj = Math.min(39, Math.floor(g)), tt = g - jj, ss = tt * tt * (3 - 2 * tt); H[i] = cp[j] + (cp[j + 1] - cp[j]) * s + bump[jj] + (bump[jj + 1] - bump[jj]) * ss; if (x < 60) H[i] += (60 - x) * 4; if (x > WW - 60) H[i] += (x - (WW - 60)) * 4; }
        this.HT = H; this.U = []; let id = 0;
        for (let t = 0; t < 2; t++) for (let k = 0; k < 3; k++) {
          let x = t === 0 ? 110 + k * 120 + R() * 50 : WW - 110 - k * 120 - R() * 50, n = 0; while (this.top(x) > WL - 30 && n++ < 60) x += t === 0 ? 7 : -7;
          this.U.push({ id: id++, team: t, k, name: NM[t][k], x, y: this.top(x) - UR, vx: 0, vy: 0, hp: 100, alive: true, air: false, face: t ? -1 : 1, shown: 100 });
        }
      },
      windOf(n) { const r = mulberry(this.seed * 31 + n * 977 + 7)(); return Math.round((r * 2 - 1) * 60); },
      newMatch(seed) { this.seed = seed | 0; this.gen(this.seed); this.projs = []; this.fx = []; this.tt = 0; this.ui = [0, 0]; this.turnNo = 0; this.over = false; this.startTurn(); },
      startTurn() {
        const t = this.tt, alive = this.U.filter(u => u.team === t && u.alive); let k = this.ui[t];
        for (let n = 0; n < 3; n++) { const u = this.U.find(v => v.team === t && v.k === (k + n) % 3); if (u && u.alive) { this.cu = u; this.ui[t] = (u.k + 1) % 3; break; } }
        if (!alive.length) return;
        this.wind = this.windOf(this.turnNo); this.phase = 'aim'; this.moving = false; this.still = 0; this.walk0 = this.cu.x; this.timer = TURN; this.aimV = null; this.walkDir = 0; this.think = 0;
        if (!this.net && this.tt === 1 && this.state === 'run') this.think = 1.1;
      },
      reset() { this.geom(); this.newMatch((Math.random() * 1e9) | 0); this.camX = clamp(this.cu.x - this.vw / 2, 0, Math.max(0, WW - this.vw)); this.state = 'ready'; },
      enter() { if (this.net) return; if (this.state !== 'run') this.reset(); },
      saveS() { QG.save(KEY, { wins: this.wins, lvl: this.lvl }); },
      mySide() { return this.net ? this.net.side : 0; },
      who(t) { const N = this.net; return !N ? (t === 0 ? 'You' : 'Computer') : N.side === t ? 'You' : String(N.names[t] || '?').slice(0, 10); },
      myTurn() { const N = this.net; return this.state === 'run' && !this.over && this.phase === 'aim' && this.tt === this.mySide() && (!N || N.side >= 0); },
      /* ---------- deterministic world ---------- */
      projStep(p, wind, units, own) {
        p.age += DT; if (WP[p.wp].wind) p.vx += wind * DT; p.vy += G * DT; p.x += p.vx * DT; p.y += p.vy * DT;
        if (p.x < -60 || p.x > WW + 60 || p.y > WH + 30) return 'gone';
        if (p.wp === 0) {
          if (p.y >= this.top(p.x)) return 'boom';
          for (const u of units) { if (!u.alive || (u.id === own && p.age < 0.25)) continue; const dx = u.x - p.x, dy = u.y - p.y; if (dx * dx + dy * dy < (UR + 3) * (UR + 3)) return 'boom'; }
        } else {
          p.fuse -= DT; if (p.fuse <= 0) return 'boom';
          const ty = this.top(p.x);
          if (p.y >= ty) { const s = (this.top(p.x + 2) - this.top(p.x - 2)) / 4, L = Math.sqrt(s * s + 1), nx = s / L, ny = -1 / L, dot = p.vx * nx + p.vy * ny; if (dot < 0) { p.vx = (p.vx - 2 * dot * nx) * 0.5; p.vy = (p.vy - 2 * dot * ny) * 0.5; } p.y = ty - 0.5; if (p.vx * p.vx + p.vy * p.vy < 400) { p.vx *= 0.8; p.vy = 0; } }
        }
        return null;
      },
      explode(x, y, wp) {
        const R = WP[wp].r, MD = WP[wp].d, H = this.HT;
        for (let i = Math.max(0, Math.floor((x - R) / 2)); i <= Math.min(NC - 1, Math.ceil((x + R) / 2)); i++) { const dx = i * 2 - x; if (dx * dx >= R * R) continue; const bot = y + Math.sqrt(R * R - dx * dx); if (H[i] < bot) H[i] = bot; }
        for (const u of this.U) {
          if (!u.alive) continue; const dx = u.x - x, dy = u.y - y, d2 = dx * dx + dy * dy, RR = R + UR; if (d2 >= RR * RR) continue;
          const d = Math.sqrt(d2), k = 1 - d / RR, dmg = Math.round(MD * k); u.hp -= dmg;
          if (d < 0.5) { u.vy -= 300 * k; } else { u.vx += dx / d * 300 * k; u.vy += dy / d * 300 * k - 150 * k; } u.air = true;
          this.floats.push({ t: '-' + dmg, x: u.x, y: u.y - 20, age: 0, c: 'bad', w: 1 });
          if (u.hp <= 0) { u.hp = 0; u.alive = false; }
        }
        this.fx.push({ k: 'boom', x, y, r: R, t: 0 }); for (let i = 0; i < 22; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 260; this.fx.push({ k: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, life: 0.5 + Math.random() * 0.6, c: pick(['#8b5a3c', '#6b4429', '#ffb347', '#ffd166', '#4a3020']) }); }
        this.shake = Math.max(this.shake, 0.8); sfx(90, 0.35, 0.09, 'sawtooth'); sfx(55, 0.5, 0.07, 'square'); buzz(40);
      },
      simStep() {
        for (let i = this.projs.length - 1; i >= 0; i--) { const p = this.projs[i], ev = this.projStep(p, this.wind, this.U, p.own); if (ev === 'boom') { this.projs.splice(i, 1); this.explode(p.x, p.y, p.wp); } else if (ev === 'gone') { this.projs.splice(i, 1); if (p.y > WL) this.fx.push({ k: 'splash', x: p.x, y: WL, t: 0 }); } }
        for (const u of this.U) {
          if (!u.alive) continue;
          if (!u.air && this.top(u.x) - UR > u.y + 1) u.air = true;
          if (!u.air) continue;
          u.vy += G * DT; u.x += u.vx * DT; u.y += u.vy * DT;
          if (u.x < UR) { u.x = UR; u.vx = -u.vx * 0.3; } else if (u.x > WW - UR) { u.x = WW - UR; u.vx = -u.vx * 0.3; }
          const ty = this.top(u.x) - UR;
          if (u.y >= ty && u.vy >= 0) { if (u.vy > 360) { const fd = Math.round((u.vy - 360) / 9); u.hp -= fd; this.floats.push({ t: '-' + fd, x: u.x, y: u.y - 20, age: 0, c: 'bad', w: 1 }); if (u.hp <= 0) { u.hp = 0; u.alive = false; } } u.y = ty; u.vx = 0; u.vy = 0; u.air = false; }
          if (u.y > WL) { u.alive = false; u.hp = 0; this.fx.push({ k: 'splash', x: u.x, y: WL, t: 0 }); sfx(200, 0.3, 0.05, 'sine'); }
        }
        if (!this.projs.length && this.U.every(u => !u.alive || !u.air)) { if (++this.still >= 60) this.endTurn(); } else this.still = 0;
      },
      runToEnd() { let n = 0; while (this.phase === 'fly' && n++ < 120 * 90) this.simStep(); },
      endTurn() {
        this.moving = false; const a = this.U.some(u => u.team === 0 && u.alive), b = this.U.some(u => u.team === 1 && u.alive);
        if (!a || !b) { this.phase = 'over'; this.over = true; const win = a ? 0 : b ? 1 : -1; const why = win < 0 ? 'Everyone is down. Draw.' : ''; if (this.net) { this.mpOver(win, why); return; } this.state = 'dead'; this.dead = 0; if (win === 0) { this.wins++; this.msg = 'Your moles win!'; JING('win'); } else { this.msg = win < 0 ? 'Draw.' : 'The computer wins.'; JING('over'); } this.score = this.wins; this.saveS(); return; }
        this.turnNo++; this.tt = 1 - this.tt; this.startTurn();
      },
      shoot(m, side) {
        if (this.over || this.phase !== 'aim' || side !== this.tt || !m) return false;
        const u = this.cu; if (!u || m.u !== u.id) return false;
        const nx = +m.x; if (!isFinite(nx) || Math.abs(nx - this.walk0) > WALK + 2) return false;
        u.x = clamp(nx, UR, WW - UR); u.y = this.top(u.x) - UR; u.air = false;
        if (m.k === 'pass') { this.phase = 'fly'; this.moving = true; this.still = 0; return true; }
        let vx = +m.vx, vy = +m.vy, wp = m.wp === 1 ? 1 : 0; if (!isFinite(vx) || !isFinite(vy)) return false; const sp = Math.sqrt(vx * vx + vy * vy); if (sp < 1) return false; if (sp > VS) { vx *= VS / sp; vy *= VS / sp; }
        const ox = vx / Math.max(1, sp) * (UR + 5), oy = vy / Math.max(1, sp) * (UR + 5);
        this.projs.push({ x: u.x + ox, y: u.y - 3 + oy, vx, vy, wp, fuse: 3, age: 0, own: u.id }); u.face = vx < 0 ? -1 : 1;
        this.phase = 'fly'; this.moving = true; this.still = 0; this.aimV = null; sfx(wp ? 300 : 160, 0.12, 0.06, wp ? 'triangle' : 'sawtooth'); return true;
      },
      /* ---------- computer ---------- */
      aiPlan() {
        const u = this.cu, foes = this.U.filter(v => v.alive && v.team !== u.team), mates = this.U.filter(v => v.alive && v.team === u.team && v !== u); let best = null;
        const tryShot = (wp, a, pw) => {
          const vx = Math.cos(a) * VS * pw, vy = Math.sin(a) * VS * pw, sp = VS * pw, p = { x: u.x + vx / sp * (UR + 5), y: u.y - 3 + vy / sp * (UR + 5), vx, vy, wp, fuse: 3, age: 0 };
          let ev = null, n = 0; while (!ev && n++ < 720) ev = this.projStep(p, this.wind, this.U, u.id); if (ev !== 'boom') return;
          const R = WP[wp].r; let sc = Math.min(...foes.map(f => Math.hypot(f.x - p.x, f.y - p.y)));
          const self = Math.hypot(u.x - p.x, u.y - p.y); if (self < R + 18) sc += 300; mates.forEach(m => { if (Math.hypot(m.x - p.x, m.y - p.y) < R + 12) sc += 150; });
          if (!best || sc < best.sc) best = { sc, a, pw, wp };
        };
        for (let deg = -176; deg <= -4; deg += 4) for (let pw = 0.3; pw <= 1.001; pw += 0.06) tryShot(0, deg * Math.PI / 180, pw);
        if (!best || best.sc > 30) for (let deg = -170; deg <= -10; deg += 5) for (let pw = 0.3; pw <= 1.001; pw += 0.07) tryShot(1, deg * Math.PI / 180, pw);
        return best;
      },
      aiFire() {
        const u = this.cu, b = this.aiPlan(); if (!b) { this.shoot({ u: u.id, x: u.x, k: 'pass' }, 1); return; }
        const na = [0.11, 0.04, 0.012][this.lvl], np = [0.12, 0.045, 0.015][this.lvl], a = b.a + rand(-na, na), pw = clamp(b.pw * (1 + rand(-np, np)), 0.1, 1);
        this.wpn = b.wp; this.shoot({ u: u.id, x: u.x, k: 'fire', vx: Math.cos(a) * VS * pw, vy: Math.sin(a) * VS * pw, wp: b.wp }, 1);
      },
      /* ---------- input ---------- */
      fireLocal() {
        const u = this.cu, A = this.aimV; this.aimV = null; if (!A || !this.myTurn() || A.p < 0.08) return;
        const m = { u: u.id, x: u.x, k: 'fire', vx: A.dx * VS * A.p, vy: A.dy * VS * A.p, wp: this.wpn };
        if (this.net) this.mpLocal(m); else this.shoot(m, 0);
      },
      passLocal() { const u = this.cu, m = { u: u.id, x: u.x, k: 'pass' }; if (this.net) this.mpLocal(m); else this.shoot(m, 0); },
      setAim(p) { const u = this.cu, sx = (u.x - this.camX) * this.sc, sy = (u.y - this.camY) * this.sc, dx = p[0] - sx, dy = p[1] - sy, L = Math.hypot(dx, dy); if (L < 4) return; this.aimV = { dx: dx / L, dy: dy / L, p: clamp(L / (Math.min(this.w, this.h) * 0.42), 0, 1) }; u.face = dx < 0 ? -1 : 1; },
      pill(k) { const pw = Math.min(88, (this.w - 50) / 3); return { x: this.w / 2 - pw * 1.5 + k * pw + 3, y: 84, w: pw - 6, h: 32 }; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          const p = ptrPos(cv, e);
          if (!this.net && (this.state === 'ready' || this.state === 'dead')) for (let k = 0; k < 3; k++) if (QG.hit(this.pill(k), p)) { this.lvl = k; this.saveS(); sfx(520, 0.03, 0.03, 'sine'); return; }
          if (this.mpTap(cv, e)) return; if (!this.myTurn()) return;
          if (QG.hit(this.bL, p)) { this.walkDir = -1; this.wptr = e.pointerId; return; } if (QG.hit(this.bR, p)) { this.walkDir = 1; this.wptr = e.pointerId; return; }
          if (QG.hit(this.bW, p)) { this.wpn = 1 - this.wpn; sfx(440, 0.04, 0.03, 'triangle'); return; }
          this.aptr = e.pointerId; this.setAim(p);
        });
        cv.addEventListener('pointermove', e => { if (e.pointerId === this.aptr && this.myTurn()) this.setAim(ptrPos(cv, e)); });
        const up = e => { if (e.pointerId === this.wptr) { this.walkDir = 0; this.wptr = null; } if (e.pointerId === this.aptr) { this.aptr = null; this.fireLocal(); } };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { if (e.pointerId === this.aptr) { this.aptr = null; this.aimV = null; } if (e.pointerId === this.wptr) { this.walkDir = 0; this.wptr = null; } });
      },
      key(e) {
        if (!this.myTurn()) return false; const dn = e.type === 'keydown', u = this.cu;
        if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { this.walkDir = dn ? (e.code === 'ArrowLeft' ? -1 : 1) : 0; return true; }
        if (e.code === 'ArrowUp' || e.code === 'ArrowDown') { if (dn) { const A = this.aimV || { dx: u.face * 0.7, dy: -0.7, p: 0 }, a = Math.atan2(A.dy, A.dx) + (e.code === 'ArrowUp' ? -0.05 : 0.05) * (A.dx < 0 ? -1 : 1); this.aimV = { dx: Math.cos(a), dy: Math.sin(a), p: A.p, key: 1 }; } return true; }
        if (e.code === 'Space') { if (dn) { const A = this.aimV || { dx: u.face * 0.7, dy: -0.7, p: 0 }; this.aimV = { dx: A.dx, dy: A.dy, p: Math.min(1, A.p + 0.035), key: 1 }; } else this.fireLocal(); return true; }
        if (e.code === 'Tab' || e.code === 'KeyQ') { if (dn) this.wpn = 1 - this.wpn; return true; }
        return false;
      },
      tick(dt) {
        this.decay(dt); dt = Math.min(dt, 0.05);
        for (const f of this.fx) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 600 * dt; } } this.fx = this.fx.filter(f => f.k === 'p' ? f.t < f.life : f.t < 0.6);
        this.U.forEach(u => { u.shown += (u.hp - u.shown) * Math.min(1, dt * 4); });
        if (this.state === 'dead') { this.dead += dt; return; }
        // camera
        const pr = this.projs[0], fly = this.U.find(u => u.alive && u.air), f = pr || fly || this.cu;
        if (f) { const tx = clamp(f.x - this.vw / 2, 0, Math.max(0, WW - this.vw)); this.camX += (tx - this.camX) * Math.min(1, dt * (pr ? 6 : 3)); }
        this.camY = this.vh >= WH ? WH - this.vh : clamp((f ? f.y : WH / 2) - this.vh * 0.55, 0, WH - this.vh);
        if (this.state !== 'run') return;
        if (this.phase === 'fly') { this.acc += dt; let n = 0; while (this.acc >= DT && n++ < 12 && this.phase === 'fly') { this.acc -= DT; this.simStep(); } if (this.acc > DT * 12) this.acc = 0; return; }
        this.acc = 0; if (this.phase !== 'aim') return;
        this.timer -= dt;
        if (this.myTurn()) {
          const u = this.cu;
          if (this.walkDir) { const nx = u.x + this.walkDir * WS * dt, ty = this.top(nx); u.face = this.walkDir;
            if (Math.abs(nx - this.walk0) <= WALK && nx > UR && nx < WW - UR && ty < WL - 4 && (this.top(u.x) - ty) / Math.max(0.001, Math.abs(nx - u.x)) < 2.2) { u.x = nx; u.y = ty - UR; if (Math.floor(this.timer * 6) !== Math.floor((this.timer + dt) * 6)) sfx(140, 0.02, 0.015, 'triangle'); } }
          if (this.timer <= 0) { this.aimV = null; this.passLocal(); }
        } else if (!this.net && this.tt === 1 && this.think > 0) { this.think -= dt; if (this.think <= 0) this.aiFire(); }
      },
      mpSetup() { return { seed: (Math.random() * 1e9) | 0 }; },
      mpInit(data) { this.newMatch(data.x ? data.x.seed : 1); },
      mpTurnSide() { return this.tt; },
      mpDo(m, side) { if (this.phase === 'fly') this.runToEnd(); return this.shoot(m, side); },
      /* ---------- drawing ---------- */
      tex() { if (this._tex) return this._tex; const o = document.createElement('canvas'); o.width = o.height = 64; const c = o.getContext('2d'), R = mulberry(5); c.fillStyle = '#8b5a3c'; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 70; i++) { c.fillStyle = R() < 0.5 ? 'rgba(60,35,20,.35)' : 'rgba(190,140,90,.25)'; c.beginPath(); c.arc(R() * 64, R() * 64, 1 + R() * 3, 0, TAU); c.fill(); } for (let i = 0; i < 6; i++) { c.fillStyle = '#a89a8a'; c.beginPath(); c.ellipse(R() * 64, R() * 64, 3 + R() * 3, 2 + R() * 2, R() * 3, 0, TAU); c.fill(); } this._tex = o; return o; },
      mole(c, u, sx, sy, s, cur) {
        if (!u.alive) { c.fillStyle = '#9aa0a8'; QG.rr(c, sx - 6 * s, sy - 12 * s, 12 * s, 16 * s, [6 * s, 6 * s, 1, 1]); c.fill(); c.fillStyle = '#6c727a'; c.fillRect(sx - 1 * s, sy - 9 * s, 2 * s, 8 * s); c.fillRect(sx - 4 * s, sy - 7 * s, 8 * s, 2 * s); return; }
        c.save(); c.translate(sx, sy); c.scale(u.face * s, s);
        const bob = cur && this.walkDir ? Math.sin(this.dead + performance.now() / 70) * 1 : 0;
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 9, 9, 2.5, 0, 0, TAU); c.fill();
        c.fillStyle = '#5a3a26'; c.fillRect(-6, 5 + bob, 4, 4); c.fillRect(2, 5 - bob, 4, 4);
        c.fillStyle = '#8b5a3c'; c.beginPath(); c.ellipse(0, 0, 9, 9.5, 0, 0, TAU); c.fill();
        c.fillStyle = '#c8956b'; c.beginPath(); c.ellipse(2, 2, 5, 6, 0, 0, TAU); c.fill();
        c.fillStyle = '#ff9aa8'; c.beginPath(); c.arc(8.5, -1, 2.6, 0, TAU); c.fill();
        c.fillStyle = '#111'; c.beginPath(); c.arc(4.5, -3.5, 1.3, 0, TAU); c.fill();
        c.fillStyle = TC[u.team]; c.beginPath(); c.arc(0, -4, 8.5, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill(); c.fillRect(-9, -5, 13, 2.5); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(-2, -8, 2.2, 0, TAU); c.fill();
        c.restore();
        if (cur && this.phase === 'aim') {
          const A = this.aimV, a = A ? Math.atan2(A.dy, A.dx) : (u.face > 0 ? -0.6 : Math.PI + 0.6);
          c.save(); c.translate(sx, sy - 1 * s); c.rotate(a); c.fillStyle = this.wpn ? '#3f7a3a' : '#5d6b4a'; if (this.wpn) { c.beginPath(); c.arc(11 * s, 0, 3.5 * s, 0, TAU); c.fill(); } else { c.fillRect(2 * s, -2.5 * s, 16 * s, 5 * s); c.fillStyle = '#2d3324'; c.fillRect(15 * s, -3 * s, 3 * s, 6 * s); } c.restore();
        }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sc = this.sc, cx = this.camX, cy = this.camY, S = (x, y) => [(x - cx) * sc, (y - cy) * sc], N = this.net, t = performance.now() / 1000;
        let g = c.createLinearGradient(0, -this.oy, 0, h); g.addColorStop(0, '#7fb6e8'); g.addColorStop(0.6, '#f6c99a'); g.addColorStop(1, '#f29f7a'); c.fillStyle = g; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        c.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 5; k++) { const x = ((k * 260 + t * (8 + this.wind * 0.6)) % (w + 300) + w + 300) % (w + 300) - 150, y = 70 + k * 37 % 120; c.beginPath(); c.ellipse(x, y, 46, 14, 0, 0, TAU); c.ellipse(x + 26, y - 8, 30, 14, 0, 0, TAU); c.fill(); }
        c.fillStyle = 'rgba(120,90,140,.35)'; c.beginPath(); c.moveTo(-this.ox, h); for (let x = -this.ox; x <= w + 20; x += 20) c.lineTo(x, h * 0.55 + Math.sin((x + cx * sc * 0.3) * 0.012) * 30 + Math.sin((x + cx * sc * 0.3) * 0.031) * 14); c.lineTo(w + 20, h); c.fill();
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 7, rand(-1, 1) * this.shake * 7);
        // terrain
        const i0 = Math.max(0, Math.floor(cx / 2) - 1), i1 = Math.min(NC - 1, Math.ceil((cx + this.W / sc) / 2) + 1), H = this.HT;
        c.beginPath(); let p = S(i0 * 2, WH + 40); c.moveTo(p[0], p[1]); for (let i = i0; i <= i1; i++) { p = S(i * 2, H[i]); c.lineTo(p[0], p[1]); } p = S(i1 * 2, WH + 40); c.lineTo(p[0], p[1]); c.closePath();
        c.save(); const pat = c.createPattern(this.tex(), 'repeat'); if (pat && pat.setTransform) pat.setTransform(new DOMMatrix().translate(-cx * sc, -cy * sc)); c.fillStyle = pat || '#8b5a3c'; c.fill(); c.restore();
        c.strokeStyle = '#5fbf3f'; c.lineWidth = Math.max(3, 5 * sc); c.lineJoin = 'round'; c.beginPath(); for (let i = i0; i <= i1; i++) { p = S(i * 2, H[i] + 1.5); if (i === i0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); } c.stroke();
        c.strokeStyle = '#3f8f2a'; c.lineWidth = Math.max(1, 1.5 * sc); c.beginPath(); for (let i = i0; i <= i1; i++) { p = S(i * 2, H[i] + 4.5); if (i === i0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); } c.stroke();
        // moles
        this.U.forEach(u => { const [x, y] = S(u.x, u.y), cur = u === this.cu && this.phase === 'aim', ms = Math.max(sc * 1.25, 1.05); this.mole(c, u, x, y - (ms - sc) * UR, ms, cur);
          if (u.alive) { const bw = 30; QG.T(c, u.name, x, y - 22 * ms - 12, UI(10), TC[u.team]); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - bw / 2, y - 22 * ms - 4, bw, 4); c.fillStyle = TC[u.team]; c.fillRect(x - bw / 2, y - 22 * ms - 4, bw * Math.max(0, u.shown) / 100, 4); }
          if (cur) { const b = Math.sin(t * 6) * 3; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 6, y - 22 * ms - 26 + b); c.lineTo(x + 6, y - 22 * ms - 26 + b); c.lineTo(x, y - 22 * ms - 18 + b); c.closePath(); c.fill(); } });
        // aim preview
        if (this.aimV && this.myTurn() && this.cu) { const A = this.aimV, u = this.cu, q = { x: u.x, y: u.y - 3, vx: A.dx * VS * A.p, vy: A.dy * VS * A.p }; c.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 14; k++) { for (let j = 0; j < 4; j++) { q.vy += G * DT; q.x += q.vx * DT; q.y += q.vy * DT; } const [x, y] = S(q.x, q.y); c.beginPath(); c.arc(x, y, 2.6 - k * 0.12, 0, TAU); c.fill(); }
          const [ux, uy] = S(u.x, u.y); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(ux, uy, 26, Math.atan2(A.dy, A.dx) - 0.3 * A.p, Math.atan2(A.dy, A.dx) + 0.3 * A.p); c.stroke(); QG.T(c, Math.round(A.p * 100) + '%', ux, uy + 30, UI(11), '#fff'); }
        // projectiles
        for (const q of this.projs) { const [x, y] = S(q.x, q.y); if (q.wp === 0) { const a = Math.atan2(q.vy, q.vx); c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ddd'; QG.rr(c, -7, -2.5, 12, 5, 2.5); c.fill(); c.fillStyle = '#e4473b'; c.beginPath(); c.moveTo(5, -2.5); c.lineTo(9, 0); c.lineTo(5, 2.5); c.fill(); c.restore(); if (Math.random() < 0.7) this.fx.push({ k: 'p', x: q.x - q.vx * 0.01, y: q.y - q.vy * 0.01, vx: rand(-20, 20), vy: rand(-30, 0), t: 0, life: 0.4, c: 'rgba(220,220,220,.7)' }); }
          else { c.fillStyle = '#3f7a3a'; c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.fill(); c.fillStyle = '#222'; c.fillRect(x - 1.5, y - 7, 3, 3); QG.T(c, String(Math.ceil(q.fuse)), x, y - 14, UI(11), '#fff'); } }
        for (const f of this.fx) { const [x, y] = S(f.x, f.y);
          if (f.k === 'p') { c.globalAlpha = Math.max(0, 1 - f.t / f.life); c.fillStyle = f.c; c.fillRect(x - 2, y - 2, 4, 4); c.globalAlpha = 1; }
          else if (f.k === 'boom') { const k = f.t / 0.6; c.globalAlpha = 1 - k; c.fillStyle = '#ffd166'; c.beginPath(); c.arc(x, y, f.r * sc * (0.5 + k * 0.8), 0, TAU); c.fill(); c.fillStyle = '#fff4d0'; c.beginPath(); c.arc(x, y, f.r * sc * 0.5 * (1 - k), 0, TAU); c.fill(); c.globalAlpha = 1; }
          else if (f.k === 'splash') { const k = f.t / 0.6; c.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 6 + k * 24, 3 + k * 6, 0, 0, TAU); c.stroke(); } }
        this.floats.forEach(fl => { if (!fl.w) return; const [x, y] = S(fl.x, fl.y); c.globalAlpha = Math.max(0, 1 - fl.age / 0.8); QG.T(c, fl.t, x, y - fl.age * 40, FN(18), '#fff'); c.globalAlpha = 1; });
        // water
        const [, wy] = S(0, WL); g = c.createLinearGradient(0, wy, 0, h); g.addColorStop(0, 'rgba(40,120,190,.85)'); g.addColorStop(1, 'rgba(15,50,100,.95)'); c.fillStyle = g; c.beginPath(); c.moveTo(-this.ox, h + 50); for (let x = -this.ox; x <= w + 12; x += 12) c.lineTo(x, wy + Math.sin(x * 0.05 + t * 2) * 3); c.lineTo(w + 12, h + 50); c.fill();
        c.restore();
        // HUD
        [0, 1].forEach(tm => { const tot = this.U.filter(u => u.team === tm).reduce((a, u) => a + Math.max(0, u.shown), 0), x = tm ? w - 14 : 14, bw = Math.min(110, w * 0.3); QG.T(c, this.who(tm), x, 24, UI(12), TC[tm], tm ? 'right' : 'left'); c.fillStyle = 'rgba(0,0,0,.3)'; QG.rr(c, tm ? x - bw : x, 34, bw, 8, 4); c.fill(); c.fillStyle = TC[tm]; QG.rr(c, tm ? x - bw * tot / 300 : x, 34, bw * tot / 300, 8, 4); c.fill(); });
        if (this.state === 'run' && !this.over) {
          QG.T(c, 'WIND', w / 2, 20, UI(10), 'rgba(40,30,50,.7)'); const wl = this.wind / 60 * 40; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2 - wl, 36); c.lineTo(w / 2 + wl, 36); c.stroke(); if (Math.abs(wl) > 2) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w / 2 + wl + Math.sign(wl) * 7, 36); c.lineTo(w / 2 + wl, 31); c.lineTo(w / 2 + wl, 41); c.fill(); }
          if (this.phase === 'aim') { QG.T(c, String(Math.max(0, Math.ceil(this.timer))), w / 2, 58, FN(20), this.timer < 6 ? '#e4473b' : '#2a1d2e'); QG.T(c, (this.myTurn() ? 'Your turn: ' : (N ? this.oppName() : 'Computer') + ': ') + this.cu.name, w / 2, 78, UI(12), TC[this.tt]); }
          if (this.myTurn()) {
            const bb = (b, s, on) => { QG.rr(c, b.x, b.y, b.w, b.h, 14); c.fillStyle = on ? 'rgba(42,29,46,.85)' : 'rgba(42,29,46,.6)'; c.fill(); QG.T(c, s, b.x + b.w / 2, b.y + b.h / 2 + 1, FN(18), '#fff'); };
            bb(this.bL, '◀', this.walkDir < 0); bb(this.bR, '▶', this.walkDir > 0); bb(this.bW, WP[this.wpn].n, false);
            const left = Math.max(0, WALK - Math.abs(this.cu.x - this.walk0)) / WALK; c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(10, this.bL.y - 8, 122, 4); c.fillStyle = '#ffd166'; c.fillRect(10, this.bL.y - 8, 122 * left, 4);
            QG.T(c, 'TAP ' + (this.wpn ? '→ BAZOOKA' : '→ GRENADE'), this.bW.x + this.bW.w / 2, this.bW.y - 8, UI(9), 'rgba(42,29,46,.7)');
          }
        }
        flashFx(c, this);
        if (N) this.mpVeil(); else QG.veil1(this, 'Wins vs the computer: ' + this.wins); this.drawFbtn(c);
        if (!N && (this.state === 'ready' || this.state === 'dead')) for (let k = 0; k < 3; k++) { const b = this.pill(k), on = this.lvl === k; QG.btn(c, b, LV[k], { fill: on ? '#2a1d2e' : 'rgba(255,255,255,.55)', fg: on ? '#fff' : '#2a1d2e', font: UI(13), r: 16 }); }
      }
    }, MIX, turnMP('mortar', 'Mole Mortar')));
  }
  skin('molemortar', { bg: ['#7fb6e8', '#f29f7a'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#2a1d2e', dim: '#6b5a6e', panel: '#fff6e8', pfg: '#2a1d2e', line: '#2a1d2e', lw: 0, r: 16, pal: ['#3b7be4', '#fff6e8', '#e4473b', '#5fbf3f'], good: '#5fbf3f', bad: '#e4473b', font: '"Lilita One","Titan One",sans-serif', fw: 400, fs: 1, mono: 'Nunito,sans-serif', mw: 800, ms: 1, veil: 'rgba(42,29,46,.55)', vfg: '#fff', slide: '#f29f7a', sbgc: '#f29f7a', sfg: '#2a1d2e', sdim: '#5a4a5e', stag: '#2a1d2e', tsize: 30, tfw: 400, tls: '.01em', frame: '' });
  NEW_SLIDES.push(mk(makeMortar(SKINS.molemortar), 'Mole Mortar', SKINS.molemortar, 'Three moles in helmets per side, one little island and a lot of explosives. Bazooka or bouncing grenade, mind the wind, blow the ground out from under them.', '#artillery #turnbased #2player', 12.7e9, 3.0e9, 2.4e9, 'mortar'));

