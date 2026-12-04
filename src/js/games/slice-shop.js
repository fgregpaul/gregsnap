  /* ===== Slice Shop: run a tiny pizza shop, carry stacks, serve the line, buy upgrades (inspired by the pizza-shop idle games) ===== */
  function makeSliceShop(sk) {
    const KEY = 'sliceshop', WW = 9, WH = 14;
    const PADS = [
      { id: 'oven2', cost: 25, x: 4.5, y: 2.85, l: 'NEW OVEN' }, { id: 'carry', cost: 60, x: 1.1, y: 9.6, l: 'BIGGER ARMS' }, { id: 'oven3', cost: 150, x: 7.5, y: 2.85, l: 'NEW OVEN' },
      { id: 'fast', cost: 250, x: 1.1, y: 4.4, l: 'HOTTER OVENS' }, { id: 'menu', cost: 400, x: 7.9, y: 9.6, l: 'NEW TOPPINGS' }, { id: 'cook', cost: 600, x: 1.1, y: 12.2, l: 'HIRE A COOK' },
      { id: 'cashier', cost: 900, x: 7.9, y: 12.2, l: 'HIRE A CASHIER' }, { id: 'shoes', cost: 1300, x: 1.1, y: 7, l: 'RUNNING SHOES' }, { id: 'neon', cost: 2000, x: 7.9, y: 4.4, l: 'NEON SIGN' }
    ];
    const OVX = [1.5, 4.5, 7.5], CTR = { x0: 2.2, x1: 6.8, y0: 6.9, y1: 7.7 }, DROP = { x: 3.2, y: 6.2 }, REG = { x: 5.9, y: 6.2 }, CASH = { x: 7.6, y: 6.4 }, DOOR = { x: 4.5, y: 14.2 };
    const SKIN = ['#f2c79b', '#d9a066', '#a8714a', '#7a4f32', '#f5d5b8'], SHIRT = ['#ef476f', '#118ab2', '#06d6a0', '#ffd166', '#8338ec', '#fb5607', '#3a86ff'];
    const blank = () => ({ money: 0, bought: [], served: 0 });
    return Object.assign({
      sk, hold: true, fsAspect: 0.66, title: 'Slice Shop', how: 'Drag anywhere to walk. Grab pizzas from the ovens, stack them on the counter, stand at the register to serve the line, then pick up your cash and spend it on the glowing pads.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      S: blank(), p: { x: 4.5, y: 4.5, f: 0, walk: 0 }, carry: 0, ovens: [0, 0, 0], ovT: [0, 0, 0], ctr: 0, cust: [], spawnT: 2, cash: 0, joy: null, cd: 0, cook: null, saveT: 0, payT: 0, t: 0, keys: {}, puffs: [],
      geom() { const s = Math.min(this.w / WW, (this.h - 50) / WH); this.s = s; this.ox0 = (this.w - s * WW) / 2; this.oy0 = 46 + (this.h - 50 - s * WH) / 2; },
      layout() { this.geom(); },
      has(id) { return this.S.bought.includes(id); },
      cap() { return this.has('carry') ? 8 : 5; },
      price() { return this.has('menu') ? 7 : 5; },
      reset() { this.geom(); this.S = Object.assign(blank(), QG.load(KEY, blank())); this.p = { x: 4.5, y: 4.5, f: 0, walk: 0 }; this.carry = 0; this.ovens = [0, 0, 0]; this.ovT = [0, 0, 0]; this.ctr = 0; this.cust = []; this.spawnT = 1.5; this.cash = 0; this.cook = this.has('cook') ? { x: 2, y: 4, carry: 0, walk: 0, f: 0 } : null; this.score = this.S.served; this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      save() { QG.save(KEY, this.S); },
      X(x) { return this.ox0 + x * this.s; }, Y(y) { return this.oy0 + y * this.s; },
      solid(x, y) { if (x < 0.35 || x > WW - 0.35 || y < 2.1 || y > WH - 0.4) return true; if (x > CTR.x0 - 0.3 && x < CTR.x1 + 0.3 && y > CTR.y0 - 0.25 && y < CTR.y1 + 0.3) return true; return false; },
      walkTo(e, tx, ty, sp, dt) { const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); if (d < 0.05) return true; const st = Math.min(d, sp * dt); e.x += dx / d * st; e.y += dy / d * st; e.f = Math.atan2(dy, dx); e.walk += dt * 10; return d < 0.1; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e); this.joy = { x: p[0], y: p[1], dx: 0, dy: 0, id: e.pointerId }; });
        cv.addEventListener('pointermove', e => { if (!this.joy || this.joy.id !== e.pointerId) return; const p = ptrPos(cv, e); let dx = p[0] - this.joy.x, dy = p[1] - this.joy.y; const d = Math.hypot(dx, dy), R = 50; if (d > R) { this.joy.x += dx / d * (d - R); this.joy.y += dy / d * (d - R); dx = dx / d * R; dy = dy / d * R; } this.joy.dx = dx / R; this.joy.dy = dy / R; });
        const up = e => { if (this.joy && this.joy.id === e.pointerId) this.joy = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      key(e) { const m = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }[e.code]; if (!m) { if (e.type === 'keydown' && (e.code === 'Space' || e.code === 'Enter')) { this.kick(); return true; } return false; } if (e.type === 'keydown') { this.kick(); this.keys[m] = 1; } else this.keys[m] = 0; return true; },
      buy(pad) {
        this.S.bought.push(pad.id); this.save(); sfx(660, 0.1, 0.05, 'sine'); sfx(990, 0.18, 0.05, 'sine'); JING('win'); this.shake = 0.3;
        this.floats.push({ t: pad.l + '!', x: this.X(pad.x), y: this.Y(pad.y) - 20, age: 0, c: 'good' });
        for (let i = 0; i < 16; i++) this.puffs.push({ x: pad.x + rand(-0.6, 0.6), y: pad.y + rand(-0.4, 0.4), t: 0, c: pick(['#ffd166', '#ef476f', '#06d6a0', '#fff']) });
        if (pad.id === 'cook') this.cook = { x: pad.x, y: pad.y, carry: 0, walk: 0, f: 0 };
      },
      tick(dt) {
        this.decay(dt); this.t += dt; for (const q of this.puffs) q.t += dt; this.puffs = this.puffs.filter(q => q.t < 0.8);
        if (this.state !== 'run') return; dt = Math.min(dt, 0.05);
        /* player movement */
        let mx = (this.keys.r ? 1 : 0) - (this.keys.l ? 1 : 0), my = (this.keys.d ? 1 : 0) - (this.keys.u ? 1 : 0);
        if (this.joy) { mx = this.joy.dx; my = this.joy.dy; }
        const ml = Math.hypot(mx, my), sp = this.has('shoes') ? 5.4 : 3.9, P = this.p;
        if (ml > 0.15) { const k = Math.min(1, ml) / ml, nx = P.x + mx * k * sp * dt, ny = P.y + my * k * sp * dt; if (!this.solid(nx, P.y)) P.x = nx; if (!this.solid(P.x, ny)) P.y = ny; P.f = Math.atan2(my, mx); P.walk += dt * 11; }
        /* ovens */
        const nOv = 1 + (this.has('oven2') ? 1 : 0) + (this.has('oven3') ? 1 : 0), ovIds = [0, this.has('oven2') ? 1 : -1, this.has('oven3') ? 2 : -1].filter(i => i >= 0), bake = this.has('fast') ? 1.7 : 2.8;
        void nOv;
        for (const i of ovIds) { if (this.ovens[i] < 6) { this.ovT[i] += dt; if (this.ovT[i] > bake) { this.ovT[i] = 0; this.ovens[i]++; } } }
        this.cd = Math.max(0, this.cd - dt);
        const near = (e, x, y, r) => Math.hypot(e.x - x, e.y - y) < r;
        const transfer = e => {
          if (this.cd > 0 && e === P) return;
          for (const i of ovIds) if (near(e, OVX[i], 2.6, 0.95) && this.ovens[i] > 0 && e.carry < (e === P ? this.cap() : 4)) { this.ovens[i]--; e.carry++; if (e === P) { this.cd = 0.11; sfx(500 + e.carry * 40, 0.03, 0.025, 'triangle'); } else e.cd = 0.15; return; }
          if (near(e, DROP.x, DROP.y, 1.0) && e.carry > 0 && this.ctr < 24) { e.carry--; this.ctr++; if (e === P) { this.cd = 0.09; sfx(380, 0.03, 0.025, 'triangle'); } return; }
        };
        P.carry = this.carry; transfer(P); this.carry = P.carry;
        /* cook: ovens -> counter */
        const C = this.cook;
        if (C) {
          C.cd = Math.max(0, (C.cd || 0) - dt); C.mode = C.mode || 'fetch';
          if (C.mode === 'fetch') {
            const best = ovIds.slice().sort((a, b) => this.ovens[b] - this.ovens[a])[0];
            if (this.walkTo(C, OVX[best], 2.6, 2.6, dt) && C.cd <= 0 && this.ovens[best] > 0) { this.ovens[best]--; C.carry++; C.cd = 0.2; }
            if (C.carry >= 4 || (C.carry > 0 && ovIds.every(i => !this.ovens[i]))) C.mode = 'drop';
          } else if (this.walkTo(C, DROP.x - 0.5, DROP.y, 2.6, dt) && C.cd <= 0) { if (this.ctr < 24) { C.carry--; this.ctr++; C.cd = 0.15; } if (C.carry <= 0) { C.carry = 0; C.mode = 'fetch'; } }
        }
        /* customers */
        this.spawnT -= dt; const maxQ = this.has('neon') ? 6 : 5;
        if (this.spawnT <= 0 && this.cust.filter(q => !q.done).length < maxQ) { this.spawnT = this.has('neon') ? rand(1.6, 3.5) : rand(2.5, 5); this.cust.push({ x: DOOR.x, y: DOOR.y, want: 1 + Math.floor(Math.random() * Math.min(4, 1 + this.S.served / 6)), got: 0, done: false, walk: 0, f: 0, sk: pick(SKIN), sh: pick(SHIRT), hair: pick(['#2b1d14', '#5a3a22', '#c98a4b', '#1b1b1b', '#e2c16b']) }); }
        let qi = 0;
        for (const q of this.cust) {
          if (q.done) { q.y += 0; if (this.walkTo(q, q.x < 4.5 ? -1 : 10, DOOR.y + 0.5, 2.4, dt) || q.y > DOOR.y) q.gone = true; continue; }
          const tx = REG.x, ty = CTR.y1 + 0.65 + qi * 0.95, tgt = qi < 5 ? [tx - (qi > 3 ? (qi - 3) * 0.9 : 0), Math.min(ty, 11.6)] : [tx - 2.2, 11.6]; this.walkTo(q, tgt[0], tgt[1], 2.2, dt); q.f = -Math.PI / 2;
          q.front = qi === 0 && near(q, tx, CTR.y1 + 0.65, 0.2); qi++;
        }
        const front = this.cust.find(q => !q.done);
        const served = (near(P, REG.x, REG.y, 0.9) || this.has('cashier')) && front && front.front;
        this.payT -= dt;
        if (served && this.ctr > 0 && this.payT <= 0) { this.ctr--; front.got++; this.payT = 0.3; sfx(800, 0.03, 0.025, 'sine'); if (front.got >= front.want) { front.done = true; this.cash += front.want * this.price(); this.S.served++; this.score = this.S.served; sfx(1200, 0.06, 0.04, 'sine'); this.floats.push({ t: '+$' + front.want * this.price(), x: this.X(REG.x), y: this.Y(CTR.y0) - 16, age: 0, c: 'good' }); } }
        this.cust = this.cust.filter(q => !q.gone);
        /* cash pile */
        if (this.cash > 0 && near(P, CASH.x, CASH.y, 0.95)) { const k = Math.min(this.cash, Math.max(1, Math.ceil(this.cash * dt * 4))); this.cash -= k; this.S.money += k; if (Math.random() < 0.5) sfx(1500, 0.02, 0.02, 'sine'); }
        /* pads: first two not bought */
        const open = PADS.filter(q => !this.has(q.id)).slice(0, 2);
        for (const pad of open) {
          if (near(P, pad.x, pad.y, 0.75) && this.S.money > 0) { pad.paid = pad.paid || 0; const k = Math.min(this.S.money, Math.max(1, Math.ceil(pad.cost * dt * 0.9)), pad.cost - pad.paid); pad.paid += k; this.S.money -= k; if (Math.random() < 0.3) sfx(900 + pad.paid / pad.cost * 600, 0.02, 0.02, 'triangle'); if (pad.paid >= pad.cost) this.buy(pad); }
        }
        this.saveT += dt; if (this.saveT > 3) { this.saveT = 0; this.save(); }
      },
      person(c, x, y, s, f, walk, skc, shc, hair, carry, apron) {
        const bob = Math.abs(Math.sin(walk)) * s * 0.04; c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, y + s * 0.3, s * 0.32, s * 0.12, 0, 0, TAU); c.fill();
        c.save(); c.translate(x, y - bob);
        c.fillStyle = shc; c.beginPath(); c.ellipse(0, 0, s * 0.3, s * 0.26, 0, 0, TAU); c.fill(); if (apron) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, s * 0.04, s * 0.18, s * 0.17, 0, 0, TAU); c.fill(); }
        c.fillStyle = skc; c.beginPath(); c.arc(0, -s * 0.28, s * 0.2, 0, TAU); c.fill(); c.fillStyle = hair; c.beginPath(); c.arc(0, -s * 0.33, s * 0.2, Math.PI * 1.05, Math.PI * 1.95); c.fill();
        if (apron) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -s * 0.5, s * 0.18, s * 0.09, 0, 0, TAU); c.fill(); c.fillRect(-s * 0.12, -s * 0.56, s * 0.24, s * 0.1); }
        c.restore();
        for (let i = 0; i < carry; i++) this.box(c, x, y - bob - s * 0.55 - i * s * 0.1, s * 0.5);
      },
      box(c, x, y, s) { c.fillStyle = '#c98a4b'; c.fillRect(x - s / 2, y - s * 0.09, s, s * 0.18); c.fillStyle = '#e6b47a'; c.fillRect(x - s / 2, y - s * 0.09, s, s * 0.07); c.fillStyle = '#d9483b'; c.fillRect(x - s * 0.12, y - s * 0.07, s * 0.24, s * 0.04); },
      pizza(c, x, y, r) { c.fillStyle = '#e8b25a'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#e8463c'; c.beginPath(); c.arc(x, y, r * 0.82, 0, TAU); c.fill(); c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(x, y, r * 0.72, 0, TAU); c.fill(); c.fillStyle = '#b8282b'; [[0.3, 0.2], [-0.35, 0.1], [0, -0.38], [0.1, 0.42], [-0.15, -0.05]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a * r, y + b * r, r * 0.13, 0, TAU); c.fill(); }); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, s = this.s, X = v => this.X(v), Y = v => this.Y(v), F = z => QG.F(z, '"Titan One","Lilita One",sans-serif');
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 4, 0);
        /* floor */
        for (let y = 2; y < WH; y++) for (let x = 0; x < WW; x++) { c.fillStyle = (x + y) % 2 ? '#f3e6d0' : '#e9d6b8'; c.fillRect(X(x), Y(y), s + 0.5, s + 0.5); }
        c.fillStyle = '#c0392b'; c.fillRect(X(0), Y(0), s * WW, s * 2); c.fillStyle = '#e74c3c'; for (let x = 0; x < WW; x += 1) if (x % 2 === 0) c.fillRect(X(x), Y(0), s, s * 2);
        c.fillStyle = '#8e2b1f'; c.fillRect(X(0), Y(2) - 4, s * WW, 4);
        c.fillStyle = '#5a3a22'; c.fillRect(X(DOOR.x - 1), Y(WH) - 3, s * 2, 6);
        /* ovens */
        const ovIds = [0, this.has('oven2') ? 1 : -1, this.has('oven3') ? 2 : -1];
        ovIds.forEach((i, k) => { if (i < 0) return; const x = X(OVX[k]); c.fillStyle = '#7f8c8d'; QG.rr(c, x - s * 0.9, Y(0.6), s * 1.8, s * 1.55, 10); c.fill(); c.fillStyle = '#4a4f55'; QG.rr(c, x - s * 0.62, Y(0.9), s * 1.24, s * 0.8, s * 0.4); c.fill(); const glow = 0.5 + 0.5 * Math.sin(this.t * 6 + k); c.fillStyle = 'rgba(255,' + (120 + glow * 60 | 0) + ',40,.9)'; QG.rr(c, x - s * 0.5, Y(1.05), s * 1.0, s * 0.5, s * 0.25); c.fill();
          const bake = this.has('fast') ? 1.7 : 2.8; c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - s * 0.6, Y(2.0), s * 1.2, 5); c.fillStyle = '#ffd166'; c.fillRect(x - s * 0.6, Y(2.0), s * 1.2 * (this.ovens[k] >= 6 ? 1 : this.ovT[k] / bake), 5);
          for (let j = 0; j < this.ovens[k]; j++) this.box(c, x + s * 0.0, Y(2.6) - j * s * 0.1, s * 0.55); });
        /* counter */
        c.fillStyle = '#6d4c33'; QG.rr(c, X(CTR.x0), Y(CTR.y0), s * (CTR.x1 - CTR.x0), s * (CTR.y1 - CTR.y0) + 6, 8); c.fill(); c.fillStyle = '#a77b52'; QG.rr(c, X(CTR.x0), Y(CTR.y0), s * (CTR.x1 - CTR.x0), s * (CTR.y1 - CTR.y0), 8); c.fill();
        for (let j = 0; j < this.ctr; j++) this.box(c, X(DROP.x) + (j % 12 >= 6 ? s * 0.6 : 0), Y(CTR.y0 + 0.4) - (j % 6) * s * 0.1 - Math.floor(j / 12) * s * 0.65, s * 0.55);
        c.fillStyle = '#2c3e50'; QG.rr(c, X(REG.x) - s * 0.35, Y(CTR.y0) + 2, s * 0.7, s * 0.5, 5); c.fill(); c.fillStyle = '#1abc9c'; c.fillRect(X(REG.x) - s * 0.25, Y(CTR.y0) + 6, s * 0.5, s * 0.18);
        /* floor marks */
        const mark = (x, y, col, lbl) => { c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([6, 5]); QG.rr(c, X(x) - s * 0.6, Y(y) - s * 0.45, s * 1.2, s * 0.9, 10); c.stroke(); c.setLineDash([]); if (lbl) QG.T(c, lbl, X(x), Y(y) + s * 0.62, F(Math.max(9, s * 0.24)), col); };
        mark(DROP.x, DROP.y, '#e67e22', 'STACK'); mark(REG.x, REG.y, this.has('cashier') ? '#16a085' : '#2980b9', 'REGISTER');
        if (this.has('cashier')) this.person(c, X(REG.x), Y(REG.y), s, 0, 0, '#d9a066', '#16a085', '#1b1b1b', 0, false);
        /* cash */
        const bills = Math.min(30, Math.ceil(this.cash / 3)); for (let j = 0; j < bills; j++) { c.fillStyle = j % 2 ? '#27ae60' : '#2ecc71'; c.fillRect(X(CASH.x) - s * 0.3 + (j % 3) * 3, Y(CASH.y) - (Math.floor(j / 3)) * 4, s * 0.5, s * 0.22); }
        if (this.cash > 0) QG.T(c, '$' + this.cash, X(CASH.x), Y(CASH.y) + s * 0.5, F(Math.max(10, s * 0.28)), '#1e8449');
        /* pads */
        PADS.filter(q => !this.has(q.id)).slice(0, 2).forEach(pad => {
          const x = X(pad.x), y = Y(pad.y), r = s * 0.62, k = (pad.paid || 0) / pad.cost, pulse = 0.85 + 0.15 * Math.sin(this.t * 4);
          c.fillStyle = 'rgba(255,209,102,' + (0.35 * pulse) + ')'; c.beginPath(); c.arc(x, y, r * 1.12, 0, TAU); c.fill();
          c.fillStyle = '#fff8e1'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#f39c12'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r - 3, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke();
          QG.T(c, '$' + (pad.cost - (pad.paid || 0)), x, y + 2, F(Math.max(10, s * 0.3)), '#c0392b'); QG.T(c, pad.l, x, y + r + 10, F(Math.max(8, s * 0.2)), '#7f4f24');
        });
        /* people, sorted by y */
        const ppl = this.cust.map(q => ({ y: q.y, d: () => { this.person(c, X(q.x), Y(q.y), s, q.f, q.walk, q.sk, q.sh, q.hair, q.done ? q.want : 0, false); if (!q.done && q.front) { const bx = X(q.x) + s * 0.5, by = Y(q.y) - s * 0.9; c.fillStyle = '#fff'; QG.rr(c, bx - 4, by - s * 0.3, s * 0.95, s * 0.5, 9); c.fill(); this.pizza(c, bx + s * 0.18, by - s * 0.05, s * 0.17); QG.T(c, (q.want - q.got) + '', bx + s * 0.6, by - s * 0.04, F(Math.max(10, s * 0.3)), '#333'); } } }));
        ppl.push({ y: this.p.y, d: () => this.person(c, X(this.p.x), Y(this.p.y), s * 1.1, this.p.f, this.p.walk, '#f2c79b', '#e74c3c', '#5a3a22', this.carry, true) });
        if (this.cook) ppl.push({ y: this.cook.y, d: () => this.person(c, X(this.cook.x), Y(this.cook.y), s, this.cook.f, this.cook.walk, '#a8714a', '#f39c12', '#1b1b1b', this.cook.carry, true) });
        ppl.sort((a, b) => a.y - b.y).forEach(q => q.d());
        for (const q of this.puffs) { c.globalAlpha = 1 - q.t / 0.8; c.fillStyle = q.c; c.beginPath(); c.arc(X(q.x), Y(q.y) - q.t * 40, 4, 0, TAU); c.fill(); } c.globalAlpha = 1;
        if (this.has('neon')) { const on = Math.sin(this.t * 3) > -0.8; QG.T(c, 'SLICE SHOP', X(4.5), Y(0.35) + 6, F(s * 0.45), on ? '#fffbe6' : 'rgba(255,255,255,.4)'); }
        c.restore();
        /* HUD */
        QG.rr(c, 12, 8, 132, 34, 17); c.fillStyle = '#1e8449'; c.fill(); QG.T(c, '$ ' + this.S.money, 26, 26, F(19), '#fff', 'left');
        QG.T(c, this.S.served + ' served', w - 14, 26, F(15), '#7f4f24', 'right');
        if (this.carry >= this.cap()) QG.T(c, 'HANDS FULL', X(this.p.x), Y(this.p.y) - s * 1.8, F(12), '#c0392b');
        if (this.joy) { c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3; c.beginPath(); c.arc(this.joy.x, this.joy.y, 50, 0, TAU); c.stroke(); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.arc(this.joy.x + this.joy.dx * 50, this.joy.y + this.joy.dy * 50, 20, 0, TAU); c.fill(); }
        drawFloats(c, this);
        if (this.state === 'ready') veil(c, w, h, 'Slice Shop', this.how);
      }
    }, MIX);
  }
  skin('sliceshop', { bg: ['#fdf1dc', '#f3e0c0'], pat: 'none', fg: '#7f4f24', dim: '#a9774a', panel: '#fffaf0', pfg: '#5a3a22', line: '#c0392b', lw: 3, hard: 4, sh: '#8e2b1f', r: 14, pal: ['#e74c3c', '#f39c12', '#27ae60', '#fff8e1'], good: '#27ae60', bad: '#c0392b', font: '"Titan One","Lilita One",sans-serif', fw: 400, fs: 1, mono: '"Nunito",sans-serif', mw: 800, ms: 1, veil: 'rgba(253,241,220,.78)', vfg: '#5a3a22', slide: '#c0392b', sbgc: '#c0392b', sfg: '#fffaf0', sdim: '#ffd9b0', stag: '#ffd166', tsize: 28, tfw: 400, tls: '.01em', frame: '' });
  NEW_SLIDES.push(mk(makeSliceShop(SKINS.sliceshop), 'Slice Shop', SKINS.sliceshop, 'Your own little pizza place. Grab boxes off the ovens, stack them on the counter, work the register and scoop up the cash. Spend it on new ovens, bigger arms, a cook and a cashier. Your shop is saved.', '#pizza #idle #tycoon #satisfying', 19.7e9, 2.8e9, 2.5e9, 'pizza'));

