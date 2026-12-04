  /* ===== stage 5h: suspects (deduction), tower of hanoi ===== */

  function makeSuspects(sk) {
    const ROOMS = ['Cafe', 'Engine', 'Lab', 'Storage', 'Deck', 'Reactor'], RX = [20, 200], RY = [20, 190, 360], RS = 140;
    const NAMES = ['Pip', 'Bo', 'Zed', 'Mae', 'Lu', 'You'], COL = ['#ff6b6b', '#ffd23f', '#6fe3a0', '#6fd0ff', '#c79bff', '#ffffff'];
    const roomRect = i => ({ x: RX[i % 2], y: RY[Math.floor(i / 2)], w: RS, h: RS }), center = i => { const r = roomRect(i); return [r.x + RS / 2, r.y + RS / 2]; };
    const CORR = [];
    for (let r = 0; r < 3; r++) CORR.push({ x: 160, y: RY[r] + 50, w: 40, h: 40, hz: true, a: r * 2, b: r * 2 + 1, mid: [180, RY[r] + 70] });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) CORR.push({ x: RX[c] + 50, y: RY[r] + RS, w: 40, h: RY[r + 1] - RY[r] - RS, a: r * 2 + c, b: (r + 1) * 2 + c, mid: [RX[c] + 70, (RY[r] + RS + RY[r + 1]) / 2] });
    const inside = (x, y) => { for (let i = 0; i < 6; i++) { const r = roomRect(i); if (x > r.x + 10 && x < r.x + r.w - 10 && y > r.y + 10 && y < r.y + r.h - 10) return true; } return CORR.some(c => c.hz ? (x > c.x - 14 && x < c.x + c.w + 14 && y > c.y + 6 && y < c.y + c.h - 6) : (x > c.x + 6 && x < c.x + c.w - 6 && y > c.y - 14 && y < c.y + c.h + 14)); };
    const roomOf = (x, y) => { for (let i = 0; i < 6; i++) { const r = roomRect(i); if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i; } return -1; };
    const nbrs = i => CORR.filter(c => c.a === i || c.b === i).map(c => ({ to: c.a === i ? c.b : c.a, mid: c.mid }));
    const TASKS = [[60, 60], [250, 70], [70, 240], [270, 250], [60, 420], [270, 440]];
    return Object.assign({
      sk, hold: true, title: 'Suspects', how: 'Drag to walk. Finish your 4 tasks, stay near others, and report bodies. Vote out the saboteur using what people saw.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], crew: [], me: null, sab: -1, bodies: [], tasks: [], done: 0, meeting: null, js: null, work: 0, t: 0, rounds: 0, sc: 1, offx: 0, offy: 0, kcd: 12, over: false, notes: [],
      geom() { this.sc = Math.min(this.w / 340, (this.h - 70) / 520); this.offx = (this.w - 340 * this.sc) / 2; this.offy = 60; this.ab = { x: this.w - 44, y: this.h - 44, r: 28 }; },
      layout() { this.geom(); },
      mk(i) { const rm = Math.floor(rand(0, 6)), cc = center(rm); return { id: i, name: NAMES[i], col: COL[i], x: cc[0] + rand(-30, 30), y: cc[1] + rand(-30, 30), ai: i < 5, alive: true, path: [], work: 0, room: rm, hist: [], seen: [], tgt: rm, wait: rand(0, 3), sab: false }; },
      reset() { this.geom(); this.crew = []; for (let i = 0; i < 6; i++) this.crew.push(this.mk(i)); this.me = this.crew[5]; this.me.x = 90; this.me.y = 95; this.sab = Math.floor(rand(0, 5)); this.crew[this.sab].sab = true; this.bodies = []; this.meeting = null; this.done = 0; this.t = 0; this.rounds = 0; this.kcd = 14; this.over = false; this.work = 0; this.js = null; this.score = 0; this.floats = [];
        this.tasks = shuf([0, 1, 2, 3, 4, 5]).slice(0, 4).map(r => ({ r, p: TASKS[r], done: false })); this.state = 'ready'; },
      enter() { this.reset(); },
      goto(c, room) { const from = roomOf(c.x, c.y) >= 0 ? roomOf(c.x, c.y) : c.room; c.tgt = room; const q = [[from, []]], seen = new Set([from]); let path = null; while (q.length) { const [n, p] = q.shift(); if (n === room) { path = p; break; } nbrs(n).forEach(nb => { if (!seen.has(nb.to)) { seen.add(nb.to); q.push([nb.to, p.concat([nb.mid, center(nb.to)])]); } }); } c.path = path || []; },
      act() {
        if (this.meeting || this.state !== 'run') return; const P = this.me; const bd = this.bodies.find(b => !b.rep && Math.hypot(b.x - P.x, b.y - P.y) < 46); if (bd) { this.startMeeting(bd); return; }
        const t = this.tasks.find(t => !t.done && Math.hypot(t.p[0] - P.x, t.p[1] - P.y) < 34); if (t) { this.work = 0.001; sfx(400, 0.05, 0.03, 'sine'); }
      },
      startMeeting(bd) {
        bd.rep = true; const room = roomOf(bd.x, bd.y), tD = bd.t, alive = this.crew.filter(c => c.alive && c.ai); const lines = [];
        const roomAt = (c, t) => { let best = null; (c.hist || []).forEach(h => { if (Math.abs(h.t - t) < 1.6 && (!best || Math.abs(h.t - t) < Math.abs(best.t - t))) best = h; }); return best ? best.r : -1; };
        alive.forEach(c => { let line, where = roomAt(c, tD - 8); if (where < 0) where = c.room; const seenN = c.seen.filter(s => Math.abs(s.t - (tD - 8)) < 16 && s.n !== c.name && s.n !== bd.victim && s.alive !== false);
          if (c.sab) { const lie = pick([0, 1, 2, 3, 4, 5].filter(r => r !== room && r !== where)); const others = alive.filter(o => o !== c); line = 'I was in ' + ROOMS[lie] + (others.length && Math.random() < 0.7 ? ' with ' + pick(others).name : ' alone') + '. Not me.'; }
          else { const s = seenN.length ? pick(seenN) : null; line = 'I was in ' + ROOMS[where] + '.' + (s ? ' I saw ' + s.n + ' in ' + ROOMS[s.r] + '.' : ' I saw nobody.'); }
          lines.push({ c, line }); });
        const mine = this.me.seen.filter(s => Math.abs(s.t - (tD - 8)) < 16 && s.n !== bd.victim).slice(-3).map(s => 'You saw ' + s.n + ' in ' + ROOMS[s.r]); this.meeting = { room, victim: bd.victim, lines, mine, voted: false, res: '' }; this.js = null; this.work = 0; sfx(200, 0.4, 0.05, 'sine'); },
      vote(i) {
        const m = this.meeting; if (!m || m.voted) return; m.voted = true; if (i === -1) { m.res = 'You skipped. No one was ejected.'; } else { const c = m.lines[i].c; if (c.sab) { this.win('Saboteur ' + c.name + ' ejected'); return; } c.alive = false; m.res = c.name + ' was not the saboteur. Ejected anyway.'; this.bodies = this.bodies.filter(b => !b.rep); this.crew.forEach(o => { if (!o.alive && o.ai) o.alive = false; }); }
        const left = this.crew.filter(c => c.alive).length; if (left <= 2) { m.res += ' Only 2 left.'; this.lose('The saboteur took over'); }
      },
      win(msg) { const n = this.crew.filter(c => c.alive).length; this.score = 300 + this.done * 25 + n * 40; this.best = Math.max(this.best, this.score); this.msg = msg + '!'; this.meeting = null; this.state = 'dead'; this.dead = 0; JING('win'); },
      lose(msg) { this.msg = msg; this.meeting && (this.meeting.res += ''); this.score = this.done * 25 + this.rounds * 10; this.best = Math.max(this.best, this.score); this.state = 'dead'; this.dead = 0; this.flash = 0.3; JING('over'); },
      closeMeeting() { if (!this.meeting || !this.meeting.voted || this.state === 'dead') return; this.meeting = null; this.rounds++; this.kcd = 16; this.crew.forEach(c => { if (c.alive) { c.path = []; c.wait = rand(1, 3); } }); const cc = center(0); this.me.x = 90; this.me.y = 95; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.geom(); const p = ptrPos(cv, e);
          if (this.meeting) { const m = this.meeting; if (!m.voted) { m.lines.forEach((l, i) => { const y = 168 + i * 58; if (p[0] > 14 && p[0] < this.w - 14 && p[1] > y && p[1] < y + 52) this.vote(i); }); if (p[1] > this.h - 64 && p[1] < this.h - 20) this.vote(-1); } else if (p[1] > this.h - 64) { if (this.state === 'run') this.closeMeeting(); } return; }
          if (Math.hypot(p[0] - this.ab.x, p[1] - this.ab.y) < this.ab.r + 10) { this.act(); return; } this.js = { ox: p[0], oy: p[1], x: p[0], y: p[1], id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (this.js && this.js.id === e.pointerId) { const p = ptrPos(cv, e); this.js.x = p[0]; this.js.y = p[1]; } });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => { if (this.js && this.js.id === e.pointerId) this.js = null; })); },
      key(e) { if (e.type === 'keydown' && (e.code === 'KeyE' || e.code === 'Space')) { this.act(); return true; } return false; },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run' || this.meeting) return; this.t += dt; const P = this.me; this.kcd -= dt;
        let vx = 0, vy = 0; if (this.js) { const dx = this.js.x - this.js.ox, dy = this.js.y - this.js.oy, d = Math.hypot(dx, dy); if (d > 8) { const k = Math.min(1, d / 45); vx = dx / d * k; vy = dy / d * k; } }
        if (vx || vy) { this.work = 0; const nx = P.x + vx * 95 * dt, ny = P.y + vy * 95 * dt; if (inside(nx, P.y)) P.x = nx; if (inside(P.x, ny)) P.y = ny; }
        if (this.work > 0) { this.work += dt / 2.2; if (this.work >= 1) { const t = this.tasks.find(t => !t.done && Math.hypot(t.p[0] - P.x, t.p[1] - P.y) < 34); if (t) { t.done = true; this.done++; this.score += 25; this.floats.push({ t: 'Task done ' + this.done + '/4', x: this.w / 2, y: 90, age: 0, c: 'good' }); JING('coin'); } this.work = 0; if (this.done >= 4) { this.win('All tasks complete'); return; } } }
        this.crew.forEach(c => { if (!c.alive) return; c.room = roomOf(c.x, c.y) >= 0 ? roomOf(c.x, c.y) : c.room; c.hs = (c.hs || 0) + dt; if (c.hs > 0.5) { c.hs = 0; c.hist.push({ t: this.t, r: c.room }); if (c.hist.length > 80) c.hist.shift(); this.crew.forEach(o => { if (o !== c && o.alive && Math.hypot(o.x - c.x, o.y - c.y) < 110 && roomOf(o.x, o.y) === c.room) { const ex = c.seen.find(s => s.n === o.name && Math.abs(s.t - this.t) < 1); if (!ex) { c.seen.push({ n: o.name, r: c.room, t: this.t }); if (c.seen.length > 60) c.seen.shift(); } } }); }
          if (!c.ai) return;
          if (c.path.length) { const tg = c.path[0], dx = tg[0] - c.x, dy = tg[1] - c.y, d = Math.hypot(dx, dy); if (d < 4) c.path.shift(); else { c.x += dx / d * 70 * dt; c.y += dy / d * 70 * dt; } if (!c.path.length) c.wait = rand(3, 7); }
          else { c.wait -= dt; if (c.wait <= 0) { this.goto(c, Math.floor(rand(0, 6))); } }
          const bd = this.bodies.find(b => !b.rep && Math.hypot(b.x - c.x, b.y - c.y) < 50); if (bd && !c.sab) { bd.timer = (bd.timer || 0) + dt; if (bd.timer > 2.5) { this.startMeeting(bd); } } });
        if (this.meeting) return;
        const s = this.crew[this.sab]; if (s.alive && this.kcd <= 0) { const rm = roomOf(s.x, s.y); if (rm >= 0) { const inRoom = this.crew.filter(o => o.alive && o !== s && roomOf(o.x, o.y) === rm); if (inRoom.length === 1 && Math.hypot(inRoom[0].x - s.x, inRoom[0].y - s.y) < 40) { const v = inRoom[0]; v.alive = false; this.bodies.push({ x: v.x, y: v.y, col: v.col, victim: v.name, t: this.t, rep: false }); this.kcd = 20; if (v === P) { this.lose('The saboteur caught you alone'); return; } } } }
        if (this.crew.filter(c => c.alive).length <= 2) this.lose('The saboteur took over');
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, sc = this.sc, ox = this.offx, oy = this.offy, P = this.me; drawBg(c, w, h);
        c.save(); c.translate(ox, oy); c.scale(sc, sc);
        CORR.forEach(k => { c.fillStyle = '#3a4258'; c.fillRect(k.x, k.y, k.w, k.h); }); for (let i = 0; i < 6; i++) { const r = roomRect(i); c.fillStyle = '#4b5470'; c.fillRect(r.x, r.y, r.w, r.h); c.strokeStyle = '#1a2030'; c.lineWidth = 4; c.strokeRect(r.x, r.y, r.w, r.h); c.fillStyle = 'rgba(255,255,255,.12)'; c.font = '700 13px sans-serif'; c.textAlign = 'center'; c.fillText(ROOMS[i], r.x + r.w / 2, r.y + 18); }
        this.tasks.forEach(t => { if (t.done) return; c.fillStyle = '#ffd23f'; c.fillRect(t.p[0] - 8, t.p[1] - 8, 16, 16); c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(t.p[0] - 8, t.p[1] - 8, 16, 16); c.fillStyle = '#000'; c.font = '700 12px sans-serif'; c.fillText('!', t.p[0], t.p[1] + 4); });
        this.bodies.forEach(b => { c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, 9, 0, Math.PI); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#e63232'; c.fillRect(b.x - 2, b.y - 4, 4, 6); });
        const vis = o => !o.ai || o === P || (roomOf(o.x, o.y) === roomOf(P.x, P.y) && roomOf(P.x, P.y) >= 0) || Math.hypot(o.x - P.x, o.y - P.y) < 70;
        this.crew.forEach(o => { if (!o.alive || !vis(o)) return; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(o.x, o.y + 9, 9, 4, 0, 0, TAU); c.fill(); c.fillStyle = o.col; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.arc(o.x, o.y, 10, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(o.x - 3.5, o.y - 2, 2.6, 0, TAU); c.arc(o.x + 3.5, o.y - 2, 2.6, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(o.x - 3.5, o.y - 2, 1.2, 0, TAU); c.arc(o.x + 3.5, o.y - 2, 1.2, 0, TAU); c.fill(); c.fillStyle = '#000'; c.fillRect(o.x - 1, o.y - 15, 2, 6); c.beginPath(); c.arc(o.x, o.y - 16, 3, 0, TAU); c.fill(); if (o === P) { c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(o.x, o.y, 14, 0, TAU); c.stroke(); } else { c.fillStyle = '#fff'; c.font = '700 9px sans-serif'; c.fillText(o.name, o.x, o.y + 23); } });
        c.restore(); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, w, 0);
        txt(c, 'Tasks ' + this.done + '/4', 16, 76, 12, sk.fg, 'left', MONO); txt(c, 'alive ' + this.crew.filter(q => q.alive).length + '/6', w - 14, 76, 12, sk.fg, 'right', MONO);
        const near = this.bodies.find(b => !b.rep && Math.hypot(b.x - P.x, b.y - P.y) < 46), nt = this.tasks.find(t => !t.done && Math.hypot(t.p[0] - P.x, t.p[1] - P.y) < 34); if (this.work > 0) { box(c, w / 2 - 60, h - 70, 120, 12, { fill: 'rgba(255,255,255,.2)', r: 6, hard: 0, soft: 0, lw: 0 }); box(c, w / 2 - 60, h - 70, Math.max(6, 120 * this.work), 12, { fill: sk.good, r: 6, hard: 0, soft: 0, lw: 0 }); }
        const a = this.ab; dot(c, a.x, a.y, a.r, near ? '#e63232' : nt ? sk.pal[1] : 'rgba(255,255,255,.25)', { lw: 2 }); txt(c, near ? 'REPORT' : nt ? 'WORK' : 'USE', a.x, a.y + 4, 10, near ? '#ffffff' : '#000000', 'center', MONO);
        if (this.js) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(this.js.ox, this.js.oy, 38, 0, TAU); c.stroke(); dot(c, this.js.x, this.js.y, 14, 'rgba(255,255,255,.5)', { lw: 0 }); }
        if (this.meeting) { const m = this.meeting; c.fillStyle = 'rgba(8,10,20,.92)'; c.fillRect(0, 56, w, h); txt(c, 'Body found: ' + m.victim, w / 2, 92, 20, '#ff6b6b', 'center'); txt(c, 'in the ' + ROOMS[m.room], w / 2, 112, 12, sk.dim, 'center', MONO); txt(c, m.mine.length ? m.mine.join('. ') + '.' : 'You saw nothing useful.', w / 2, 138, 10, sk.pal[1], 'center', MONO);
          m.lines.forEach((l, i) => { const y = 168 + i * 58; box(c, 14, y, w - 28, 52, { fill: l.c.alive ? '#2a3350' : '#555', r: 8, hard: 0, soft: 0, lw: 0 }); dot(c, 34, y + 26, 10, l.c.col, { lw: 1.5 }); txt(c, l.c.name, 52, y + 18, 13, '#ffffff', 'left'); const ws = l.line.split(' '); let L = ['']; ws.forEach(q => { if ((L[L.length - 1] + ' ' + q).length > 34) L.push(q); else L[L.length - 1] += (L[L.length - 1] ? ' ' : '') + q; }); L.slice(0, 2).forEach((s, k) => txt(c, s, 52, y + 32 + k * 12, 10, '#cdd6f0', 'left', MONO)); });
          if (!m.voted) { box(c, w / 2 - 70, h - 64, 140, 40, { fill: '#3a4258', r: 10, hard: 0, soft: 0, lw: 0 }); txt(c, 'SKIP VOTE', w / 2, h - 39, 12, '#ffffff', 'center', MONO); txt(c, 'Tap who you think the saboteur is', w / 2, h - 74, 10, sk.dim, 'center', MONO); } else { txt(c, m.res, w / 2, h - 80, 11, '#ffffff', 'center', MONO); if (this.state === 'run') { box(c, w / 2 - 70, h - 64, 140, 40, { fill: sk.good, r: 10, hard: 0, soft: 0, lw: 0 }); txt(c, 'CONTINUE', w / 2, h - 39, 12, '#000000', 'center', MONO); } } }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeHanoi(sk) {
    return Object.assign({
      sk, hold: true, title: 'Tower of Hanoi', how: 'Move the whole stack to the right peg. Tap a peg to pick up its top disc, then tap where to drop it. Never put a big disc on a small one.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], pegs: [[], [], []], sel: -1, n: 3, moves: 0, level: 0, anim: 0,
      geom() { this.pw = (this.w - 20) / 3; this.by = Math.floor(this.h * 0.66); this.dh = Math.min(24, (this.by - 120) / 8); },
      layout() { this.geom(); },
      load(n) { this.n = n; this.pegs = [[], [], []]; for (let i = n; i >= 1; i--) this.pegs[0].push(i); this.sel = -1; this.moves = 0; },
      reset() { this.geom(); this.level = 0; this.score = 0; this.load(3); this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      tap(i) {
        if (this.state !== 'run') return;
        if (this.sel < 0) { if (this.pegs[i].length) { this.sel = i; sfx(520, 0.05, 0.03, 'sine'); } return; }
        if (i === this.sel) { this.sel = -1; return; }
        const d = this.pegs[this.sel][this.pegs[this.sel].length - 1], t = this.pegs[i][this.pegs[i].length - 1];
        if (t && t < d) { this.floats.push({ t: 'too big', x: this.gx(i), y: this.by - 80, age: 0, c: 'bad' }); sfx(150, 0.1, 0.03, 'sine'); this.sel = -1; return; }
        this.pegs[i].push(this.pegs[this.sel].pop()); this.sel = -1; this.moves++; sfx(380 + d * 30, 0.08, 0.04, 'sine');
        if (this.pegs[2].length === this.n) { const opt = Math.pow(2, this.n) - 1, pts = 100 + this.n * 20 + Math.max(0, (opt * 3 - this.moves) * 2) - (this.moves > opt ? 0 : 0); this.score += pts; this.best = Math.max(this.best, this.score); this.floats.push({ t: (this.moves === opt ? 'PERFECT ' : '') + '+' + pts, x: this.w / 2, y: this.h * 0.3, age: 0, c: 'good' }); JING('win'); this.level++; if (this.n >= 7) { this.msg = 'Every tower solved!'; this.state = 'dead'; this.dead = 0; } else this.load(this.n + 1); }
      },
      gx(i) { return 10 + this.pw * i + this.pw / 2; },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.geom(); const p = ptrPos(cv, e); if (p[1] > this.by + 50 && p[1] < this.by + 90 && Math.abs(p[0] - this.w / 2) < 70) { this.load(this.n); sfx(250, 0.08, 0.03, 'sine'); return; } const i = Math.floor((p[0] - 10) / this.pw); if (i >= 0 && i < 3 && p[1] > 90) this.tap(i); }); },
      key(e) { if (e.type !== 'keydown') return false; const m = { Digit1: 0, Digit2: 1, Digit3: 2, KeyA: 0, KeyS: 1, KeyD: 2 }[e.code]; if (m == null) return false; this.tap(m); return true; },
      tick(dt) { this.decay(dt); if (this.state === 'dead') this.dead += dt; },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, by = this.by, dh = this.dh; this.geom(); drawBg(c, w, this.h);
        txt(c, 'TOWER OF HANOI', w / 2, 30, 18, sk.fg, 'center'); txt(c, this.n + ' discs   moves ' + this.moves + '   best ' + (Math.pow(2, this.n) - 1), w / 2, 52, 11, sk.dim, 'center', MONO); txt(c, String(this.score), 16, 78, 22, sk.fg, 'left');
        for (let i = 0; i < 3; i++) { const x = this.gx(i); box(c, x - 4, by - dh * 8.4, 8, dh * 8.4, { fill: sk.pal[3], r: 4, hard: 0, soft: 0, lw: 0 }); box(c, x - this.pw * 0.45, by, this.pw * 0.9, 10, { fill: sk.pal[3], r: 5, hard: 0, soft: 0, lw: 0 }); if (i === 2) txt(c, 'GOAL', x, by + 30, 11, sk.dim, 'center', MONO);
          this.pegs[i].forEach((d, k) => { const lift = this.sel === i && k === this.pegs[i].length - 1, ww = 24 + d * ((this.pw * 0.86 - 24) / 7), y = lift ? by - dh * 8.8 : by - dh * (k + 1); box(c, x - ww / 2, y, ww, dh - 2, { fill: 'hsl(' + (d * 47 + 10) + ',70%,' + (sk.dark ? '62%' : '55%') + ')', r: Math.min(sk.r + 3, 10), hard: Math.min(sk.hard, 2), soft: 0, lw: sk.lw }); }); }
        box(c, w / 2 - 54, by + 54, 108, 30, { fill: sk.panel, r: 10, hard: 0, soft: 0, lw: sk.lw ? 2 : 0 }); txt(c, 'RESTART', w / 2, by + 74, 11, sk.pfg, 'center', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  skin('spaceship', { bg: ['#0e1224', '#161b36'], pat: 'speck', patc: 'rgba(255,255,255,.07)', fg: '#f0f3ff', dim: '#8d96bf', panel: '#2a3350', pfg: '#f0f3ff', dark: true, line: '#7a86c2', lw: 2, r: 8, pal: ['#ff6b6b', '#ffd23f', '#6fe3a0', '#6fd0ff'], good: '#6fe3a0', bad: '#ff6b6b', font: '"Exo 2","Arial",sans-serif', fw: 800, fs: 1, mono: '"Share Tech Mono","Courier New",monospace', mw: 400, ms: 1, veil: 'rgba(14,18,36,.88)', vfg: '#f0f3ff', slide: '#0e1224', sbgc: '#0e1224', sfg: '#f0f3ff', sdim: '#9aa3cc', stag: '#6fd0ff', tsize: 26, tfw: 800, tls: '.02em', frame: 'box-shadow:0 0 0 2px #7a86c2,0 0 26px rgba(111,208,255,.28)' });
  skin('pastel', { bg: ['#fdf1e3', '#f7e2f0'], pat: 'dots', patc: 'rgba(0,0,0,.04)', fg: '#3a2f4a', dim: '#8a7c9a', panel: '#ffffff', pfg: '#3a2f4a', line: '#3a2f4a', lw: 2, hard: 3, sh: '#c9a6d6', r: 12, pal: ['#ff8fa3', '#ffc971', '#8fd9b6', '#8fb8ff'], good: '#4cbf8a', bad: '#e5566d', font: '"Quicksand","Arial Rounded MT Bold",sans-serif', fw: 700, fs: 1, mono: '"Nunito","Courier New",monospace', mw: 800, ms: 0.9, veil: 'rgba(253,241,227,.9)', vfg: '#3a2f4a', slide: '#f7e2f0', sbgc: '#f7e2f0', sfg: '#3a2f4a', sdim: '#8a7c9a', stag: '#e5566d', tsize: 27, tfw: 700, tls: '0', frame: 'border-radius:20px;box-shadow:0 0 0 3px #3a2f4a,5px 5px 0 3px #c9a6d6' });

  NEW_SLIDES.push(
    mk(makeSuspectsPx(SKINS.spaceship), 'Suspects', SKINS.spaceship, 'Fourteen rooms, eight crewmates, one saboteur. Do tasks, report bodies, give your alibi in meetings and vote. Or be the saboteur: kill, vent, sabotage and lie.', '#deduction #saboteur #pixelart', 15.9e9, 6.1e9, 3.4e9, 'sus'),
    mk(makeHanoi(SKINS.pastel), 'Tower of Hanoi', SKINS.pastel, 'Move the whole stack to the far peg. Small on big only. Starts with 3 discs and goes up to 7.', '#hanoi #puzzle #brain', 3.1e9, 640e6, 130e6, 'hanoi')
  );

