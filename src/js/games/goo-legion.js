  /* ===== Goo Legion: merge slimes on the gate, stop the heroes (inspired by Slime Legion) =====
     Heroes walk a winding path down to the slime grove's gate. Summon slimes onto the 5x3 rampart,
     drag two matching ones together to merge them up a level, and pick a power after every wave. */
  function makeGoo(sk) {
    const FONT = '"Titan One","Lilita One",system-ui,sans-serif', UI = '"Nunito",system-ui,sans-serif';
    const TYPES = [
      { n: 'Ember', b: '#ff6b4a', d: '#b8341d', l: '#ffc0ad', rate: 0.95, dmg: 10 },
      { n: 'Frost', b: '#63c3ff', d: '#2a79c0', l: '#d0eeff', rate: 1.05, dmg: 6 },
      { n: 'Venom', b: '#7ee05a', d: '#3a9024', l: '#d2f7c2', rate: 1.1, dmg: 4 },
      { n: 'Spark', b: '#ffd93b', d: '#c08f08', l: '#fff4b3', rate: 1.3, dmg: 7 },
    ];
    const COLS = 5, ROWS = 3, MAXLV = 8;
    const HERO = {
      squire: { hp: 26, sp: 0.05, g: 3, dmg: 1, body: '#9aa6bc', cape: '#3d6fd1', r: 1, arm: 0 },
      ranger: { hp: 17, sp: 0.085, g: 3, dmg: 1, body: '#6b8f3e', cape: '#2f5a24', r: 0.9, arm: 0 },
      knight: { hp: 80, sp: 0.032, g: 6, dmg: 2, body: '#7f8aa0', cape: '#b8323a', r: 1.2, arm: 2 },
      cleric: { hp: 36, sp: 0.045, g: 5, dmg: 1, body: '#efe9d8', cape: '#e0b43a', r: 1, arm: 0, heal: 1 },
      boss:   { hp: 520, sp: 0.024, g: 40, dmg: 6, body: '#e6b93a', cape: '#7a2bb8', r: 1.8, arm: 3 },
    };
    const PATH = [[0.14, -0.04], [0.14, 0.2], [0.84, 0.2], [0.84, 0.47], [0.2, 0.47], [0.2, 0.74], [0.62, 0.74], [0.62, 0.9], [0.5, 0.9], [0.5, 1.02]];
    const SKILLS = [
      { id: 'fire', n: 'Hot Goo', d: 'Ember slimes deal +35% damage', c: 0 },
      { id: 'splash', n: 'Big Splash', d: 'Ember blasts are 40% wider', c: 0 },
      { id: 'ice', n: 'Deep Freeze', d: 'Frost slows harder and longer', c: 1 },
      { id: 'icedmg', n: 'Brain Freeze', d: 'Frost slimes deal +50% damage', c: 1 },
      { id: 'psn', n: 'Toxic Ooze', d: 'Venom poison is 45% stronger', c: 2 },
      { id: 'spread', n: 'Plague Puff', d: 'Venom hits poison heroes nearby', c: 2 },
      { id: 'zap', n: 'Overcharge', d: 'Spark chains jump to +1 hero', c: 3 },
      { id: 'zapdmg', n: 'Static Jelly', d: 'Spark slimes deal +35% damage', c: 3 },
      { id: 'rate', n: 'Quick Jiggle', d: 'All slimes attack 12% faster', c: -1 },
      { id: 'dmg', n: 'Sharp Goo', d: 'All slimes deal +15% damage', c: -1 },
      { id: 'gold', n: 'Gold Belly', d: '+30% gold from heroes', c: -1 },
      { id: 'cheap', n: 'Bulk Blobs', d: 'Summons cost 15% less', c: -1 },
      { id: 'lucky', n: 'Lucky Split', d: '+20% chance a summon is level 2', c: -1 },
      { id: 'wall', n: 'Mend the Gate', d: 'Gate gets +6 HP and +6 max HP', c: -1 },
      { id: 'piggy', n: 'Piggy Slime', d: 'Earn 12% of your gold after each wave', c: -1 },
    ];
    const SAVE = 'gregsnap_goolegion_v1';
    let save = { best: 0 }; try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s) save = s; } catch (_) {}
    const store = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch (_) {} };
    const T = (c, s, x, y, sz, col, al, f, stroke) => { c.font = (f === UI ? '800 ' : '400 ') + Math.round(sz) + 'px ' + (f || FONT); c.textAlign = al || 'center'; c.textBaseline = 'middle'; if (stroke) { c.lineJoin = 'round'; c.lineWidth = Math.max(3, sz * 0.22); c.strokeStyle = stroke; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); };
    const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.max(0, Math.min(r, w / 2, h / 2))); };
    const deco = (() => { const rng = mulberry(4242), out = []; const segD = (px, py) => { let best = 9; for (let i = 0; i < PATH.length - 1; i++) { const [ax, ay] = PATH[i], [bx, by] = PATH[i + 1], dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); best = Math.min(best, Math.hypot(px - ax - dx * t, py - ay - dy * t)); } return best; };
      for (let i = 0; i < 400 && out.length < 34; i++) { const x = rng(), y = rng() * 0.95; if (segD(x, y) > 0.1) out.push({ x, y, k: rng() < 0.6 ? 0 : rng() < 0.6 ? 1 : 2, s: 0.7 + rng() * 0.6 }); } return out.sort((a, b) => a.y - b.y); })();

    function slime(c, x, y, s, ty, lv, t, sq, look) {
      const C = TYPES[ty], k = 0.3 + Math.min(lv, MAXLV) * 0.03, rw = s * k, rh = s * k * 0.95 * (1 - sq * 0.25), wob = Math.sin(t * 3 + x * 0.05) * 0.04;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y + 2, rw * 1.05, rw * 0.28, 0, 0, TAU); c.fill();
      const ww = rw * (1 + sq * 0.18 + wob);
      c.beginPath(); c.moveTo(x - ww, y); c.bezierCurveTo(x - ww, y - rh * 1.45, x + ww, y - rh * 1.45, x + ww, y); c.quadraticCurveTo(x, y + rh * 0.2, x - ww, y); c.closePath();
      const g = c.createRadialGradient(x - ww * 0.3, y - rh * 0.8, rw * 0.1, x, y - rh * 0.4, rw * 1.3); g.addColorStop(0, C.l); g.addColorStop(0.45, C.b); g.addColorStop(1, C.d);
      c.fillStyle = g; c.fill();
      if (lv >= 4) { c.strokeStyle = C.d; c.lineWidth = Math.max(1.5, s * 0.03); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - ww * 0.42, y - rh * 0.78, ww * 0.16, rh * 0.11, -0.6, 0, TAU); c.fill();
      const ey = y - rh * 0.5, es = rw * 0.17, lx = (look ? look[0] : 0) * es * 0.35, ly = (look ? look[1] : -1) * es * 0.35;
      [-1, 1].forEach(sd => { const ex = x + sd * rw * 0.33; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, es, es * 1.15, 0, 0, TAU); c.fill(); c.fillStyle = '#22202a'; c.beginPath(); c.arc(ex + lx, ey + ly, es * 0.55, 0, TAU); c.fill(); });
      if (lv >= 3) { c.strokeStyle = '#22202a'; c.lineWidth = Math.max(1.2, s * 0.025); [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(x + sd * rw * 0.15, ey - es * 1.3); c.lineTo(x + sd * rw * 0.5, ey - es * 1.7); c.stroke(); }); }
      c.fillStyle = '#22202a'; c.beginPath(); c.ellipse(x, y - rh * 0.22, rw * 0.12, rw * (sq > 0.3 ? 0.1 : 0.05), 0, 0, Math.PI); c.fill();
      if (lv >= 5) { const cy = y - rh * 1.18, cw = rw * 0.55; c.fillStyle = '#ffd34d'; c.beginPath(); c.moveTo(x - cw, cy); c.lineTo(x - cw, cy - cw * 0.6); c.lineTo(x - cw * 0.5, cy - cw * 0.25); c.lineTo(x, cy - cw * 0.8); c.lineTo(x + cw * 0.5, cy - cw * 0.25); c.lineTo(x + cw, cy - cw * 0.6); c.lineTo(x + cw, cy); c.closePath(); c.fill(); c.fillStyle = '#ff5e7e'; c.beginPath(); c.arc(x, cy - cw * 0.25, cw * 0.14, 0, TAU); c.fill(); }
    }

    function hero(c, x, y, R, H, t, h) {
      const bob = Math.abs(Math.sin(t * 9 + h.id)) * R * 0.18, yy = y - bob, dir = h.dx < 0 ? -1 : 1;
      c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, y + R * 0.9, R * 0.75, R * 0.25, 0, 0, TAU); c.fill();
      c.fillStyle = H.cape; c.beginPath(); c.moveTo(x - R * 0.6, yy - R * 0.2); c.lineTo(x + R * 0.6, yy - R * 0.2); c.lineTo(x + R * 0.75, yy + R * 0.85); c.lineTo(x - R * 0.75, yy + R * 0.85); c.closePath(); c.fill();
      c.fillStyle = H.body; rr(c, x - R * 0.5, yy - R * 0.3, R, R * 1.05, R * 0.3); c.fill();
      c.fillStyle = '#ffd9b3'; c.beginPath(); c.arc(x, yy - R * 0.62, R * 0.46, 0, TAU); c.fill();
      c.fillStyle = h.k === 'ranger' ? '#4d7a2c' : h.k === 'cleric' ? '#fff' : h.k === 'boss' ? '#ffd34d' : '#c3cad8';
      c.beginPath(); c.arc(x, yy - R * 0.7, R * 0.48, Math.PI, 0); c.fill();
      if (h.k === 'knight') { c.fillStyle = '#c3cad8'; c.fillRect(x - R * 0.48, yy - R * 0.72, R * 0.96, R * 0.22); c.fillStyle = '#22202a'; c.fillRect(x - R * 0.32, yy - R * 0.6, R * 0.64, R * 0.07); }
      else { c.fillStyle = '#22202a'; c.beginPath(); c.arc(x - R * 0.16 + dir * R * 0.05, yy - R * 0.55, R * 0.07, 0, TAU); c.arc(x + R * 0.16 + dir * R * 0.05, yy - R * 0.55, R * 0.07, 0, TAU); c.fill(); }
      if (h.k === 'boss') { c.fillStyle = '#ffd34d'; c.beginPath(); c.moveTo(x - R * 0.45, yy - R * 1.05); c.lineTo(x - R * 0.45, yy - R * 1.45); c.lineTo(x - R * 0.2, yy - R * 1.2); c.lineTo(x, yy - R * 1.55); c.lineTo(x + R * 0.2, yy - R * 1.2); c.lineTo(x + R * 0.45, yy - R * 1.45); c.lineTo(x + R * 0.45, yy - R * 1.05); c.closePath(); c.fill(); }
      c.strokeStyle = h.k === 'cleric' ? '#a77b3c' : h.k === 'ranger' ? '#7a4b22' : '#e8ecf4'; c.lineWidth = Math.max(1.5, R * 0.16); c.lineCap = 'round';
      const sw = Math.sin(t * 9 + h.id) * 0.3; c.beginPath();
      if (h.k === 'ranger') { c.arc(x + dir * R * 0.7, yy, R * 0.55, -1.2, 1.2); }
      else if (h.k === 'cleric') { c.moveTo(x + dir * R * 0.7, yy + R * 0.8); c.lineTo(x + dir * R * 0.7, yy - R * 0.9); }
      else { c.moveTo(x + dir * R * 0.55, yy + R * 0.2); c.lineTo(x + dir * R * (0.9 + sw * 0.2), yy - R * (0.7 - sw)); }
      c.stroke(); if (h.k === 'cleric') { c.fillStyle = '#7ee0ff'; c.beginPath(); c.arc(x + dir * R * 0.7, yy - R * 0.95, R * 0.2, 0, TAU); c.fill(); }
      c.lineCap = 'butt';
      if (h.slowT > 0) { c.fillStyle = 'rgba(120,200,255,.35)'; c.beginPath(); c.arc(x, yy, R * 1.1, 0, TAU); c.fill(); }
      if (h.psnT > 0) { c.fillStyle = 'rgba(126,224,90,.85)'; for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1 + h.id; c.beginPath(); c.arc(x + Math.cos(a) * R * 0.7, yy - R * 0.4 - ((t * 0.8 + i * 0.33) % 1) * R, R * 0.13, 0, TAU); c.fill(); } }
      if (h.hp < h.max) { const bw = R * 2, f = Math.max(0, h.hp / h.max); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x - bw / 2 - 1, yy - R * 1.4 - (h.k === 'boss' ? R * 0.35 : 0), bw + 2, 5); c.fillStyle = f > 0.5 ? '#7ee05a' : f > 0.25 ? '#ffd93b' : '#ff6b4a'; c.fillRect(x - bw / 2, yy - R * 1.4 + 1 - (h.k === 'boss' ? R * 0.35 : 0), bw * f, 3); }
    }

    return Object.assign({
      sk, hold: true, noVeil: true, fsAspect: 0.62, title: 'Goo Legion', how: 'Tap SUMMON to put slimes on the gate. Drag two matching slimes together to merge them. Pick a power after every wave. Do not let the heroes break in.',
      state: 'ready', score: 0, best: save.best || 0, dead: 0, shake: 0, flash: 0, floats: [], t: 0, spd: 1,
      geom() {
        const w = this.w, h = this.h; this.top = 50; this.botH = 66;
        this.s = Math.floor(Math.min((w - 20) / COLS, h * 0.11, 84));
        this.gy = h - this.botH - ROWS * this.s - 4; this.gx = Math.round((w - COLS * this.s) / 2);
        this.wallH = Math.max(18, Math.round(this.s * 0.38));
        this.fx0 = 8; this.fy0 = this.top; this.fw = w - 16; this.fh = Math.max(80, this.gy - this.wallH - this.top);
        this.pts = PATH.map(([x, y]) => [this.fx0 + x * this.fw, this.fy0 + y * this.fh]);
        this.seg = []; let L = 0; for (let i = 0; i < this.pts.length - 1; i++) { const a = this.pts[i], b = this.pts[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); this.seg.push([L, d]); L += d; } this.plen = L;
        this.R = Math.max(8, Math.min(this.fw, this.fh * 1.4) * 0.04);
      },
      layout() { this.geom(); this.shots = []; },
      at(s) { const L = s * this.plen; for (let i = 0; i < this.seg.length; i++) { const [a, d] = this.seg[i]; if (L <= a + d || i === this.seg.length - 1) { const k = clamp((L - a) / (d || 1), 0, 1), p = this.pts[i], q = this.pts[i + 1]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, q[0] - p[0]]; } } return this.pts[this.pts.length - 1]; },
      slotXY(i) { const cx = i % COLS, cy = Math.floor(i / COLS); return [this.gx + cx * this.s + this.s / 2, this.gy + cy * this.s + this.s * 0.78]; },
      reset() {
        this.geom(); this.grid = Array(COLS * ROWS).fill(null); this.heroes = []; this.shots = []; this.zaps = []; this.fx = []; this.floats = [];
        this.wave = 0; this.gold = 30; this.summons = 0; this.gate = this.gateMax = 20; this.score = 0; this.mods = {}; this.picks = null; this.banner = 0; this.hid = 0; this.drag = null; this.phase = 'prep'; this.prep = 1.2; this.state = 'ready';
      },
      enter() {},
      m(id) { return this.mods[id] || 0; },
      cost() { return Math.round((10 + this.summons * 3) * Math.pow(0.85, this.m('cheap'))); },
      stat(sl) { const ty = TYPES[sl.t]; let d = ty.dmg * Math.pow(2.35, sl.lv - 1) * (1 + 0.15 * this.m('dmg')); if (sl.t === 0) d *= 1 + 0.35 * this.m('fire'); if (sl.t === 1) d *= 1 + 0.5 * this.m('icedmg'); if (sl.t === 3) d *= 1 + 0.35 * this.m('zapdmg'); return { dmg: d, rate: ty.rate / (1 + 0.07 * (sl.lv - 1)) / (1 + 0.12 * this.m('rate')) }; },
      summon() {
        const c = this.cost(), free = []; this.grid.forEach((v, i) => { if (!v) free.push(i); });
        if (!free.length) { this.floats.push({ t: 'gate is full, merge!', x: this.w / 2, y: this.gy - 10, age: 0, c: '#ffd93b' }); sfx(200, 0.08, 0.03, 'square'); return; }
        if (this.gold < c) { this.floats.push({ t: 'need ' + c + ' gold', x: this.w / 2, y: this.gy - 10, age: 0, c: '#ff6b4a' }); sfx(200, 0.08, 0.03, 'square'); return; }
        this.gold -= c; this.summons++; const i = pick(free), lv = Math.random() < 0.2 * this.m('lucky') ? 2 : 1;
        this.grid[i] = { t: Math.floor(Math.random() * TYPES.length), lv, cd: Math.random() * 0.5, sq: 1, pop: 1 }; sfx(300, 0.06, 0.04, 'sine'); setTimeout(() => sfx(450, 0.08, 0.04, 'sine'), 50);
      },
      startWave() {
        this.wave++; this.phase = 'wave'; this.banner = 2; const n = this.wave, q = [];
        const cnt = Math.min(44, 5 + n * 2);
        for (let i = 0; i < cnt; i++) { const r = Math.random(); let k = 'squire'; if (n >= 2 && r < 0.25) k = 'ranger'; if (n >= 3 && r > 0.8) k = 'knight'; if (n >= 4 && r > 0.65 && r <= 0.8) k = 'cleric'; q.push(k); }
        if (n % 5 === 0) q.push('boss');
        this.queue = q; this.spawnT = 0.3; this.spawnGap = Math.max(0.42, 1.15 - n * 0.04); this.hpMul = Math.pow(1.21, n - 1) * (1 + n * 0.03);
        try { JING('start'); } catch (_) {}
      },
      spawn(k) { const H = HERO[k], hp = H.hp * this.hpMul * (k === 'boss' ? 1 + this.wave * 0.05 : 1); this.heroes.push({ id: this.hid++, k, H, s: 0, hp, max: hp, slowT: 0, slow: 0, psnT: 0, psn: 0, healT: 2, dx: 0 }); },
      hit(h, d, ty) { if (h.dead) return; const dd = ty === 'psn' ? d : Math.max(d * 0.25, d - h.H.arm * (1 + this.wave * 0.12)); h.hp -= dd; h.hurt = 0.12; if (h.hp <= 0) this.kill(h); },
      kill(h) { if (h.dead) return; h.dead = true; const g = Math.round((h.H.g + Math.floor(this.wave / 3)) * (1 + 0.3 * this.m('gold'))); this.gold += g; this.score += h.H.g * 10; this.best = Math.max(this.best, this.score);
        const [x, y] = this.at(h.s); this.floats.push({ t: '+' + g, x, y: y - this.R * 1.5, age: 0, c: '#ffd93b' }); for (let i = 0; i < 6; i++) this.fx.push({ x, y, vx: rand(-60, 60), vy: rand(-110, -30), t: 0, c: '#ffe27a', r: 2.5 }); sfx(880, 0.05, 0.025, 'triangle'); },
      fire(i, sl) {
        const live = this.heroes.filter(h => !h.dead); if (!live.length) return false;
        let tgt = live[0]; live.forEach(h => { if (h.s > tgt.s) tgt = h; });
        const st = this.stat(sl), [sx, sy] = this.slotXY(i); sl.sq = 1;
        if (sl.t === 3) {
          const chain = 2 + Math.floor(sl.lv / 2) + this.m('zap'), hitL = [tgt]; let cur = tgt, dmg = st.dmg;
          for (let k = 1; k < chain; k++) { const [cx, cy] = this.at(cur.s); let nb = null, bd = this.R * 7; live.forEach(h => { if (hitL.includes(h)) return; const [hx, hy] = this.at(h.s), d = Math.hypot(hx - cx, hy - cy); if (d < bd) { bd = d; nb = h; } }); if (!nb) break; hitL.push(nb); cur = nb; }
          const P = [[sx, sy - this.s * 0.4]]; hitL.forEach((h, k) => { const [hx, hy] = this.at(h.s); P.push([hx, hy]); this.hit(h, dmg * Math.pow(0.8, k), 'zap'); });
          this.zaps.push({ P, t: 0.14 }); sfx(1200 + Math.random() * 300, 0.04, 0.015, 'square'); return true;
        }
        this.shots.push({ x: sx, y: sy - this.s * 0.4, tgt, t: sl.t, lv: sl.lv, dmg: st.dmg, v: 520 + sl.lv * 30 });
        sfx([240, 760, 330][sl.t], 0.04, 0.012, 'sine'); return true;
      },
      land(sh, x, y) {
        const h = sh.tgt;
        if (sh.t === 0) { const R = this.R * (2.6 + sh.lv * 0.15) * (1 + 0.4 * this.m('splash')); this.heroes.forEach(o => { if (o.dead) return; const [ox, oy] = this.at(o.s), d = Math.hypot(ox - x, oy - y); if (o === h) this.hit(o, sh.dmg, 'fire'); else if (d < R) this.hit(o, sh.dmg * 0.5, 'fire'); }); this.fx.push({ boom: R, x, y, t: 0 }); }
        else if (sh.t === 1) { if (!h.dead) { this.hit(h, sh.dmg, 'ice'); h.slow = Math.max(h.slow, Math.min(0.75, 0.32 + sh.lv * 0.04 + 0.1 * this.m('ice'))); h.slowT = Math.max(h.slowT, 1.5 + 0.5 * this.m('ice')); } }
        else if (sh.t === 2) { const p = sh.dmg * 1.4 * (1 + 0.45 * this.m('psn')), tg = this.m('spread') ? this.heroes.filter(o => !o.dead && Math.hypot(this.at(o.s)[0] - x, this.at(o.s)[1] - y) < this.R * (2 + this.m('spread'))) : (h.dead ? [] : [h]);
          if (!h.dead) this.hit(h, sh.dmg, 'psn'); tg.forEach(o => { o.psn = Math.max(o.psn, p); o.psnT = 3; }); }
      },
      choose() { const pool = shuf(SKILLS.filter(s => !(s.id === 'spread' && this.m('spread') >= 2))); this.picks = pool.slice(0, 3); this.phase = 'pick'; this.pickT = 0; JING('win'); },
      apply(s) {
        this.mods[s.id] = (this.mods[s.id] || 0) + 1; if (s.id === 'wall') { this.gateMax += 6; this.gate += 6; }
        this.picks = null; this.phase = 'prep'; this.prep = 1.5; sfx(660, 0.08, 0.04, 'sine'); setTimeout(() => sfx(990, 0.1, 0.04, 'sine'), 80);
      },
      rects() {
        const w = this.w, h = this.h, by = h - this.botH + 8;
        return { sum: { x: w / 2 - 80, y: by, w: 160, h: 50 }, spd: { x: w - 58, y: 8, w: 48, h: 32 }, play: { x: w / 2 - 95, y: h * 0.72, w: 190, h: 58 },
          cards: (this.picks || []).map((s, i) => ({ x: 22, y: h * 0.28 + i * 86, w: w - 44, h: 74, s })) };
      },
      inR(p, r) { return r && p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h; },
      slotAt(p) { const cx = Math.floor((p[0] - this.gx) / this.s), cy = Math.floor((p[1] - this.gy) / this.s); return cx >= 0 && cy >= 0 && cx < COLS && cy < ROWS ? cy * COLS + cx : -1; },
      drop(a, b) {
        const A = this.grid[a], B = this.grid[b]; if (a === b || !A) return;
        if (!B) { this.grid[b] = A; this.grid[a] = null; A.sq = 0.6; sfx(420, 0.04, 0.03, 'sine'); return; }
        if (A.t === B.t && A.lv === B.lv && A.lv < MAXLV) { this.grid[a] = null; B.lv++; B.sq = 1; B.pop = 1; const [x, y] = this.slotXY(b); for (let i = 0; i < 10; i++) this.fx.push({ x, y: y - this.s * 0.3, vx: rand(-110, 110), vy: rand(-160, -40), t: 0, c: TYPES[B.t].b, r: 3.5 }); this.floats.push({ t: 'Lv ' + B.lv + '!', x, y: y - this.s * 0.8, age: 0, c: '#ffffff' }); sfx(330 + B.lv * 70, 0.12, 0.05, 'sine'); setTimeout(() => sfx(500 + B.lv * 90, 0.12, 0.04, 'sine'), 70); this.score += B.lv * 5; return; }
        this.grid[a] = B; this.grid[b] = A; sfx(380, 0.04, 0.03, 'sine');
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          this.geom(); const p = ptrPos(cv, e), R = this.rects();
          if (this.state === 'ready') { this.reset(); this.state = 'run'; try { JING('start'); } catch (_) {} return; }
          if (this.state === 'dead') { if (this.dead > 0.8) { this.reset(); this.state = 'run'; } return; }
          if (this.phase === 'pick') { if (this.pickT < 0.45) return; const cd = R.cards.find(r => this.inR(p, r)); if (cd) this.apply(cd.s); return; }
          if (this.inR(p, R.spd)) { this.spd = this.spd === 1 ? 2 : 1; sfx(520, 0.04, 0.03, 'sine'); return; }
          if (this.inR(p, R.sum)) { this.summon(); return; }
          const i = this.slotAt(p); if (i >= 0 && this.grid[i]) { this.drag = { i, p, id: e.pointerId, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} sfx(600, 0.03, 0.02, 'sine'); }
        });
        cv.addEventListener('pointermove', e => { if (this.drag && this.drag.id === e.pointerId) { this.drag.p = ptrPos(cv, e); this.drag.moved = true; } });
        const up = e => { if (!this.drag || this.drag.id !== e.pointerId) return; const d = this.drag; this.drag = null; if (this.state !== 'run') return; const j = this.slotAt(ptrPos(cv, e)); if (j >= 0) this.drop(d.i, j); };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { if (this.drag && this.drag.id === e.pointerId) this.drag = null; });
      },
      key(e) { if (e.type !== 'keydown' || this.state !== 'run') return false; if (e.key === ' ' || e.key === 's' || e.key === 'S') { this.summon(); return true; } if (this.phase === 'pick' && /^[123]$/.test(e.key) && this.picks) { this.apply(this.picks[+e.key - 1]); return true; } return false; },
      tick(dt0) {
        this.t += dt0; this.decay(dt0);
        this.fx.forEach(f => { f.t += dt0; if (!f.boom) { f.x += f.vx * dt0; f.y += f.vy * dt0; f.vy += 320 * dt0; } }); this.fx = this.fx.filter(f => f.t < (f.boom ? 0.3 : 0.7));
        this.zaps.forEach(z => z.t -= dt0); this.zaps = this.zaps.filter(z => z.t > 0);
        this.grid.forEach(sl => { if (sl) { sl.sq = Math.max(0, sl.sq - dt0 * 4); sl.pop = Math.max(0, (sl.pop || 0) - dt0 * 3); } });
        if (this.state === 'dead') { this.dead += dt0; return; }
        if (this.state !== 'run') return;
        if (this.phase === 'pick') { this.pickT += dt0; return; }
        const dt = dt0 * this.spd; this.banner = Math.max(0, this.banner - dt0);
        if (this.phase === 'prep') { this.prep -= dt; if (this.prep <= 0) this.startWave(); }
        if (this.phase === 'wave' && this.queue.length) { this.spawnT -= dt; if (this.spawnT <= 0) { this.spawn(this.queue.shift()); this.spawnT = this.spawnGap * rand(0.7, 1.3); } }
        this.heroes.forEach(h => {
          if (h.dead) return; if (h.hurt) h.hurt = Math.max(0, h.hurt - dt);
          if (h.slowT > 0) { h.slowT -= dt; if (h.slowT <= 0) h.slow = 0; }
          if (h.psnT > 0) { h.psnT -= dt; this.hit(h, h.psn * dt, 'psn'); if (h.dead) return; }
          if (h.H.heal) { h.healT -= dt; if (h.healT <= 0) { h.healT = 2.6; const [x, y] = this.at(h.s); this.heroes.forEach(o => { if (!o.dead && Math.hypot(this.at(o.s)[0] - x, this.at(o.s)[1] - y) < this.R * 6) o.hp = Math.min(o.max, o.hp + o.max * 0.1); }); this.fx.push({ boom: this.R * 6, x, y, t: 0, heal: 1 }); } }
          const before = this.at(h.s); h.s += h.H.sp * (1 - h.slow) * dt; const after = this.at(h.s); h.dx = after[0] - before[0];
          if (h.s >= 1) { h.dead = true; h.through = true; this.gate -= h.H.dmg; this.shake = 0.6; this.flash = 0.35; sfx(110, 0.25, 0.06, 'sawtooth'); this.floats.push({ t: '-' + h.H.dmg, x: this.w / 2, y: this.gy - this.wallH, age: 0, c: '#ff6b4a' }); }
        });
        this.heroes = this.heroes.filter(h => !h.dead);
        if (this.gate <= 0) { this.gate = 0; this.state = 'dead'; this.dead = 0; save.best = Math.max(save.best || 0, this.wave); store(); try { JING('over'); } catch (_) {} return; }
        this.grid.forEach((sl, i) => { if (!sl) return; sl.cd -= dt; if (sl.cd <= 0) { if (this.fire(i, sl)) sl.cd = this.stat(sl).rate; else sl.cd = 0.1; } });
        this.shots.forEach(sh => { const tp = sh.tgt.dead ? (sh.last || [sh.x, sh.y - 400]) : this.at(sh.tgt.s); sh.last = [tp[0], tp[1]]; const dx = tp[0] - sh.x, dy = tp[1] - sh.y, d = Math.hypot(dx, dy), st = sh.v * dt * (this.fh / 320);
          if (d <= st) { sh.done = true; if (!sh.tgt.dead || sh.t === 0) this.land(sh, tp[0], tp[1]); } else { sh.x += dx / d * st; sh.y += dy / d * st; } });
        this.shots = this.shots.filter(s => !s.done);
        if (this.phase === 'wave' && !this.queue.length && !this.heroes.length) {
          const bonus = 10 + this.wave * 2 + Math.floor(this.gold * 0.12 * this.m('piggy')); this.gold += bonus; this.score += this.wave * 50; this.best = Math.max(this.best, this.score);
          this.floats.push({ t: 'wave clear +' + bonus, x: this.w / 2, y: this.fy0 + this.fh * 0.5, age: 0, c: '#ffd93b' }); save.best = Math.max(save.best || 0, this.wave); store();
          this.shots = []; this.choose();
        }
      },
      drawField(c) {
        const x0 = this.fx0, y0 = this.fy0, fw = this.fw, fh = this.fh;
        const g = c.createLinearGradient(0, y0, 0, y0 + fh); g.addColorStop(0, '#5aa04a'); g.addColorStop(1, '#3f8a3a');
        c.fillStyle = g; rr(c, x0, y0 - 6, fw, fh + 10, 14); c.fill();
        c.lineJoin = 'round'; c.lineCap = 'round';
        const pth = () => { c.beginPath(); this.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
        c.save(); rr(c, x0, y0 - 6, fw, fh + 10, 14); c.clip();
        c.strokeStyle = '#8a6a3f'; c.lineWidth = this.R * 3.3; pth(); c.stroke();
        c.strokeStyle = '#d9b77a'; c.lineWidth = this.R * 2.7; pth(); c.stroke();
        c.strokeStyle = 'rgba(160,120,70,.35)'; c.lineWidth = 2; c.setLineDash([3, 9]); pth(); c.stroke(); c.setLineDash([]);
        deco.forEach(d => { const x = x0 + d.x * fw, y = y0 + d.y * fh, r = this.R * 1.3 * d.s;
          if (d.k === 0) { c.fillStyle = '#6b4a2b'; c.fillRect(x - r * 0.15, y - r * 0.2, r * 0.3, r * 0.7); c.fillStyle = '#2f6e2c'; c.beginPath(); c.arc(x, y - r * 0.6, r * 0.75, 0, TAU); c.fill(); c.fillStyle = '#3f8a3a'; c.beginPath(); c.arc(x - r * 0.2, y - r * 0.8, r * 0.45, 0, TAU); c.fill(); }
          else if (d.k === 1) { c.fillStyle = '#367a32'; c.beginPath(); c.arc(x - r * 0.3, y, r * 0.4, 0, TAU); c.arc(x + r * 0.3, y, r * 0.4, 0, TAU); c.arc(x, y - r * 0.25, r * 0.45, 0, TAU); c.fill(); }
          else { c.fillStyle = '#ffe9f2'; c.beginPath(); c.arc(x, y, r * 0.18, 0, TAU); c.fill(); c.fillStyle = '#ff8fc5'; c.beginPath(); c.arc(x + r * 0.35, y + r * 0.1, r * 0.14, 0, TAU); c.fill(); } });
        c.restore(); c.lineCap = 'butt';
      },
      drawWall(c) {
        const w = this.w, y = this.gy - this.wallH, H = this.wallH;
        c.fillStyle = '#5b5670'; c.fillRect(0, y, w, H); c.fillStyle = '#6d6886';
        for (let r = 0; r < 2; r++) for (let x = (r ? -14 : 0); x < w; x += 28) { rr(c, x + 2, y + 2 + r * H / 2, 24, H / 2 - 4, 3); c.fill(); }
        const gw = this.R * 3.6; c.fillStyle = '#3a2a22'; rr(c, w / 2 - gw / 2, y - 4, gw, H + 4, gw * 0.4); c.fill(); c.fillStyle = '#7a5434'; rr(c, w / 2 - gw / 2 + 3, y, gw - 6, H, gw * 0.35); c.fill();
        c.strokeStyle = '#4b3420'; c.lineWidth = 2; for (let k = 1; k < 3; k++) { c.beginPath(); c.moveTo(w / 2 - gw / 2 + k * gw / 3, y + 2); c.lineTo(w / 2 - gw / 2 + k * gw / 3, y + H); c.stroke(); }
        c.fillStyle = '#2c3a2e'; rr(c, this.gx - 6, this.gy - 2, COLS * this.s + 12, ROWS * this.s + 6, 12); c.fill();
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h; this.geom();
        if (this.state === 'ready') return this.drawTitle(c);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        this.drawField(c); this.drawWall(c);
        const sorted = this.heroes.slice().sort((a, b) => this.at(a.s)[1] - this.at(b.s)[1]);
        sorted.forEach(hh => { const [x, y] = this.at(hh.s); c.save(); if (hh.hurt) c.globalAlpha = 0.65; hero(c, x, y, this.R * hh.H.r, hh.H, this.t, hh); c.restore(); });
        for (let i = 0; i < COLS * ROWS; i++) { const cx = this.gx + (i % COLS) * this.s, cy = this.gy + Math.floor(i / COLS) * this.s; c.fillStyle = ((i % COLS) + Math.floor(i / COLS)) % 2 ? '#3b5a43' : '#35523c'; rr(c, cx + 3, cy + 3, this.s - 6, this.s - 6, 10); c.fill(); }
        const look = (() => { const live = this.heroes.filter(x => !x.dead); if (!live.length) return null; let tg = live[0]; live.forEach(x => { if (x.s > tg.s) tg = x; }); return this.at(tg.s); })();
        this.grid.forEach((sl, i) => { if (!sl || (this.drag && this.drag.i === i && this.drag.moved)) return; const [x, y] = this.slotXY(i), lk = look ? [clamp((look[0] - x) / 120, -1, 1), -1] : [0, -0.3];
          slime(c, x, y, this.s * (1 + sl.pop * 0.25), sl.t, sl.lv, this.t, sl.sq, lk); this.badge(c, x + this.s * 0.32, y - this.s * 0.05, sl.lv, sl.t); });
        if (this.drag && this.drag.moved && this.grid[this.drag.i]) { const sl = this.grid[this.drag.i], j = this.slotAt(this.drag.p);
          if (j >= 0 && j !== this.drag.i) { const tg = this.grid[j], ok = tg && tg.t === sl.t && tg.lv === sl.lv && sl.lv < MAXLV; c.strokeStyle = ok ? '#ffd93b' : 'rgba(255,255,255,.5)'; c.lineWidth = 3; rr(c, this.gx + (j % COLS) * this.s + 3, this.gy + Math.floor(j / COLS) * this.s + 3, this.s - 6, this.s - 6, 10); c.stroke(); }
          slime(c, this.drag.p[0], this.drag.p[1] + this.s * 0.3, this.s * 1.1, sl.t, sl.lv, this.t, 0.2, [0, 1]); }
        this.shots.forEach(sh => { const C = TYPES[sh.t]; c.fillStyle = C.b; c.beginPath(); c.arc(sh.x, sh.y, 3 + sh.lv * 0.5, 0, TAU); c.fill(); c.fillStyle = C.l; c.beginPath(); c.arc(sh.x - 1, sh.y - 1, 1.5 + sh.lv * 0.2, 0, TAU); c.fill(); });
        this.zaps.forEach(z => { c.strokeStyle = 'rgba(255,240,120,' + (z.t / 0.14) + ')'; c.lineWidth = 2.5; c.beginPath(); z.P.forEach((p, k) => { if (!k) { c.moveTo(p[0], p[1]); return; } const q = z.P[k - 1]; for (let s = 1; s <= 4; s++) { const f = s / 4; c.lineTo(q[0] + (p[0] - q[0]) * f + (s < 4 ? rand(-6, 6) : 0), q[1] + (p[1] - q[1]) * f + (s < 4 ? rand(-6, 6) : 0)); } }); c.stroke(); });
        this.fx.forEach(f => { if (f.boom) { const k = f.t / 0.3; c.strokeStyle = f.heal ? 'rgba(160,255,200,' + (1 - k) * 0.7 + ')' : 'rgba(255,140,60,' + (1 - k) + ')'; c.lineWidth = f.heal ? 2 : 4; c.beginPath(); c.arc(f.x, f.y, f.boom * (0.4 + k * 0.6), 0, TAU); c.stroke(); return; } c.globalAlpha = 1 - f.t / 0.7; c.fillStyle = f.c; c.beginPath(); c.arc(f.x, f.y, f.r, 0, TAU); c.fill(); c.globalAlpha = 1; });
        c.restore();
        this.drawHud(c);
        this.floats.forEach(q => { c.globalAlpha = Math.max(0, 1 - q.age / 0.8); T(c, q.t, q.x, q.y - q.age * 34, 15, q.c, 'center', FONT, '#1c2a20'); c.globalAlpha = 1; });
        if (this.flash > 0) { c.fillStyle = 'rgba(255,60,40,' + this.flash * 0.35 + ')'; c.fillRect(-this.ox, -this.oy, this.W, this.H); }
        if (this.banner > 0 && this.phase === 'wave') { const a = Math.min(1, this.banner * 2); c.globalAlpha = a; T(c, this.wave % 5 === 0 ? 'Wave ' + this.wave + ' · BOSS!' : 'Wave ' + this.wave, w / 2, this.fy0 + this.fh * 0.33, 34, '#ffffff', 'center', FONT, '#1c2a20'); c.globalAlpha = 1; }
        if (this.phase === 'pick' && this.picks) this.drawPick(c);
        if (this.state === 'dead') this.drawOver(c);
      },
      badge(c, x, y, lv, ty) { const r = Math.max(7, this.s * 0.13); c.fillStyle = '#1c2a20'; c.beginPath(); c.arc(x, y, r + 1.5, 0, TAU); c.fill(); c.fillStyle = TYPES[ty].d; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); T(c, String(lv), x, y + 1, r * 1.3, '#fff', 'center', UI); },
      drawHud(c) {
        const w = this.w, R = this.rects();
        c.fillStyle = 'rgba(20,34,26,.75)'; rr(c, 8, 8, 112, 32, 16); c.fill(); c.fillStyle = '#ffd93b'; c.beginPath(); c.arc(25, 24, 8, 0, TAU); c.fill(); c.fillStyle = '#c08f08'; c.beginPath(); c.arc(25, 24, 4.5, 0, TAU); c.fill();
        T(c, String(this.gold), 40, 25, 17, '#fff', 'left', UI);
        const gx = 128, gw = Math.max(60, w - gx - 66); c.fillStyle = 'rgba(20,34,26,.75)'; rr(c, gx, 8, gw, 32, 16); c.fill();
        c.fillStyle = 'rgba(255,255,255,.12)'; rr(c, gx + 8, 18, gw - 16, 12, 6); c.fill(); c.fillStyle = this.gate / this.gateMax > 0.35 ? '#7ee05a' : '#ff6b4a'; rr(c, gx + 8, 18, (gw - 16) * clamp(this.gate / this.gateMax, 0, 1), 12, 6); c.fill();
        T(c, 'Wave ' + Math.max(1, this.wave) + '  ·  gate ' + Math.ceil(this.gate), gx + gw / 2, 24, 10, '#fff', 'center', UI);
        c.fillStyle = this.spd === 2 ? '#ffd93b' : 'rgba(20,34,26,.75)'; rr(c, R.spd.x, R.spd.y, R.spd.w, R.spd.h, 16); c.fill(); T(c, 'x' + this.spd, R.spd.x + R.spd.w / 2, R.spd.y + 17, 15, this.spd === 2 ? '#1c2a20' : '#fff', 'center', UI);
        const B = R.sum, cost = this.cost(), can = this.gold >= cost && this.grid.some(v => !v), pl = can ? 1 + Math.sin(this.t * 5) * 0.025 : 1;
        c.save(); c.translate(B.x + B.w / 2, B.y + B.h / 2); c.scale(pl, pl);
        c.fillStyle = can ? '#3a9024' : '#3d4a40'; rr(c, -B.w / 2, -B.h / 2 + 5, B.w, B.h, 25); c.fill(); c.fillStyle = can ? '#7ee05a' : '#56655a'; rr(c, -B.w / 2, -B.h / 2, B.w, B.h, 25); c.fill();
        T(c, 'SUMMON', 0, -6, 19, '#fff', 'center', FONT, can ? '#2c6a1a' : '#3d4a40'); T(c, cost + ' gold', 0, 13, 11, can ? '#1c4a10' : '#a0aea4', 'center', UI); c.restore();
        if (this.phase === 'prep' && this.wave === 0) T(c, 'summon slimes, then drag twins together', w / 2, this.gy - this.wallH - 16, 12, '#fff', 'center', UI, '#1c2a20');
      },
      drawPick(c) {
        const w = this.w, h = this.h, R = this.rects(), k = Math.min(1, this.pickT * 4);
        c.fillStyle = 'rgba(14,26,18,' + 0.82 * k + ')'; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        T(c, 'Wave ' + this.wave + ' cleared!', w / 2, h * 0.16, 28, '#ffd93b', 'center', FONT, '#1c2a20'); T(c, 'pick a power', w / 2, h * 0.16 + 30, 13, '#cfe8c6', 'center', UI);
        R.cards.forEach((r, i) => { const y = r.y + (1 - k) * (30 + i * 20), col = r.s.c >= 0 ? TYPES[r.s.c] : { b: '#c6b6ff', d: '#7a62c9', l: '#eee8ff' }, lv = this.m(r.s.id);
          c.fillStyle = col.d; rr(c, r.x, y + 4, r.w, r.h, 16); c.fill(); c.fillStyle = '#fbfff7'; rr(c, r.x, y, r.w, r.h, 16); c.fill();
          if (r.s.c >= 0) slime(c, r.x + 36, y + r.h * 0.72, 74, r.s.c, 1, this.t, 0, [0, -1]); else { c.fillStyle = col.b; c.beginPath(); c.arc(r.x + 36, y + r.h / 2, 18, 0, TAU); c.fill(); T(c, '★', r.x + 36, y + r.h / 2 + 1, 20, '#fff', 'center', UI); }
          T(c, r.s.n + (lv ? ' ' + 'I'.repeat(Math.min(lv + 1, 5)) : ''), r.x + 70, y + 26, 18, '#1c2a20', 'left', FONT); { let fs = 12; c.font = '800 12px ' + UI; const mw = r.w - 80, tw = c.measureText(r.s.d).width; if (tw > mw) fs = Math.max(9, 12 * mw / tw); T(c, r.s.d, r.x + 70, y + 50, fs, '#4c5c50', 'left', UI); } });
      },
      drawOver(c) {
        const w = this.w, h = this.h, k = Math.min(1, this.dead * 3);
        c.fillStyle = 'rgba(14,26,18,' + 0.85 * k + ')'; c.fillRect(-this.ox, -this.oy, this.W, this.H); c.globalAlpha = k;
        T(c, 'The gate fell!', w / 2, h * 0.34, 34, '#ff6b4a', 'center', FONT, '#1c2a20');
        T(c, 'You held out until wave ' + this.wave, w / 2, h * 0.34 + 40, 15, '#fff', 'center', UI); T(c, 'best wave ' + (save.best || 0) + '  ·  ' + this.score + ' pts', w / 2, h * 0.34 + 64, 12, '#cfe8c6', 'center', UI);
        slime(c, w / 2, h * 0.58, 130, 2, 2, this.t, 0.6, [0, 1]);
        if (this.dead > 0.8) { const B = this.rects().play; c.fillStyle = '#3a9024'; rr(c, B.x, B.y + 5, B.w, B.h, 29); c.fill(); c.fillStyle = '#7ee05a'; rr(c, B.x, B.y, B.w, B.h, 29); c.fill(); T(c, 'TRY AGAIN', w / 2, B.y + B.h / 2, 21, '#fff', 'center', FONT, '#2c6a1a'); }
        c.globalAlpha = 1;
      },
      drawTitle(c) {
        const w = this.w, h = this.h; this.drawField(c);
        c.fillStyle = 'rgba(14,26,18,.55)'; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        const s = Math.min(w, h) / 360; [[0, 1], [1, 2], [2, 3], [3, 1]].forEach(([ty, lv], i) => { const x = w / 2 + (i - 1.5) * 70 * s, y = h * 0.42 + Math.abs(Math.sin(this.t * 3 + i)) * -14 * s; slime(c, x, y, 110 * s, ty, lv + (i === 1 ? 3 : 0), this.t, Math.max(0, Math.sin(this.t * 3 + i + 1.4)) * 0.4, [0, -0.5]); });
        T(c, 'GOO', w / 2, h * 0.17, 54 * Math.min(1.2, s), '#7ee05a', 'center', FONT, '#1c2a20'); T(c, 'LEGION', w / 2, h * 0.17 + 50 * Math.min(1.2, s), 44 * Math.min(1.2, s), '#ffd93b', 'center', FONT, '#1c2a20');
        T(c, 'merge slimes · guard the grove', w / 2, h * 0.53, 14, '#e6f7df', 'center', UI, '#1c2a20');
        const B = this.rects().play, p = 1 + Math.sin(this.t * 3) * 0.03; c.save(); c.translate(w / 2, B.y + B.h / 2); c.scale(p, p);
        c.fillStyle = '#3a9024'; rr(c, -B.w / 2, -B.h / 2 + 6, B.w, B.h, 29); c.fill(); c.fillStyle = '#7ee05a'; rr(c, -B.w / 2, -B.h / 2, B.w, B.h, 29); c.fill(); T(c, 'PLAY', 0, 1, 26, '#fff', 'center', FONT, '#2c6a1a'); c.restore();
        if (save.best) T(c, 'best wave ' + save.best, w / 2, B.y + B.h + 28, 13, '#e6f7df', 'center', UI, '#1c2a20');
      },
    }, MIX);
  }
  skin('goo', { bg: ['#1f3b2c', '#13261c'], pat: 'speck', patc: 'rgba(180,255,170,.06)', fg: '#f2ffe9', dim: '#a9cfa0', panel: '#2b4d39', pfg: '#f2ffe9', dark: true, line: '#7ee05a', lw: 0, r: 12, pal: ['#7ee05a', '#ff6b4a', '#63c3ff', '#ffd93b'], good: '#7ee05a', bad: '#ff6b4a', font: '"Titan One","Lilita One",sans-serif', fw: 400, fs: 1, mono: '"Nunito",system-ui,sans-serif', mw: 800, ms: 0.92, veil: 'rgba(19,38,28,.8)', vfg: '#f2ffe9', slide: '#13261c', sbgc: '#13261c', sfg: '#f2ffe9', sdim: '#bfe0b5', stag: '#7ee05a', tsize: 28, tfw: 400, tls: '.02em', frame: '' });
  NEW_SLIDES.push(mk(makeGoo(SKINS.goo), 'Goo Legion', SKINS.goo, 'Heroes are marching on the slime grove. Summon slimes onto the gate, drag twins together to merge them bigger, and pick a new power after every wave. Boss every 5 waves.', '#towerdefense #merge #slimes', 16.2e9, 2.8e9, 2.5e9, 'goo'));

