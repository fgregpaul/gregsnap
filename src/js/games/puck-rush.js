  /* ===== Puck Rush: air hockey, vs the computer or a friend (realtime online like Rally: host runs the puck) ===== */
  function makePuck(sk) {
    const WIN = 7, TH = 1.6, PR = 0.045, MR = 0.08, GW = 0.36;
    const online = {
      mp: true, mpKind: 'puck', mpMin: 2, mpSub: '1 vs 1, everyone else can watch', mpNote: 'Puck Rush is 1 vs 1: the first friend to join plays, anyone after that watches. First to ' + WIN + '.', net: null, why: '',
      cbtn() { const bw = Math.min(220, this.w - 60), bh = 44; return { x: this.w / 2 - bw / 2, y: Math.min(this.h - bh * 2 - 30, this.h / 2 + 80), w: bw, h: bh }; },
      fbtn() { const c = this.cbtn(); return { x: c.x, y: c.y + c.h + 10, w: c.w, h: c.h }; },
      drawFbtn(c) {
        if (this.net || (this.state !== 'ready' && this.state !== 'dead')) return; const b = this.fbtn(), cb = this.cbtn(), inL = NET.s && NET.s.kind === 'puck';
        QG.btn(c, cb, this.state === 'dead' ? 'PLAY AGAIN' : 'PLAY COMPUTER', { fill: '#ffffff', fg: '#0b1d3a', font: QG.F(15, '"Orbitron",sans-serif', 700), r: 22 });
        QG.btn(c, b, inL ? 'LOBBY ' + NET.s.code + ' (' + NET.s.players.length + ')' : 'PLAY A FRIEND', { fill: '#ff2d6f', fg: '#ffffff', font: QG.F(15, '"Orbitron",sans-serif', 700), r: 22 });
        if (this.why && this.state === 'ready') txt(c, this.why, this.w / 2, b.y + 66, 12, '#ff9db8', 'center', MONO);
      },
      mpBegin(data, me) {
        this.net = { role: me === 'h' ? 'host' : 'client', me, data, side: data.a === me ? 0 : data.b === me ? 1 : -1, names: data.names, n: data.n, sendT: 0, snapT: 0, over: false, last: null, age: 0, rm: { x: 0.5, y: 0.2 }, rmp: { x: 0.5, y: 0.2 } };
        window.__mpGame = this; this.newGame(); this.state = 'run'; try { JING('start'); } catch (_) {}
      },
      mpHostStart(players) { if (players.length < 2) return null; const n = ((this.net && this.net.n) || 0) + 1, a = players[0], b = players[1]; const data = { a: a.id, b: b.id, names: [a.name, b.name], n }; this.mpBegin(data, 'h'); return data; },
      mpClientStart(data, me) { this.mpBegin(data, me); },
      mpRematch() { if (this.net && this.net.role === 'host' && NET.s) { const d = this.mpHostStart(NET.s.players); if (d) NET.start(d); } },
      mpOver(side, why) { const N = this.net; if (!N || N.over) return; N.over = true; N.why = why || ''; this.state = 'dead'; this.dead = 0; this.msg = side < 0 ? 'Match over.' : N.side < 0 ? N.names[side] + ' wins!' : side === N.side ? 'You win!' : 'You lose.'; try { JING(side === N.side ? 'win' : 'over'); } catch (_) {} },
      mpMsg(from, d) {
        const N = this.net; if (!N || !d || typeof d !== 'object') return;
        if (N.role === 'host') { if (d.t === 'm' && from === N.data.b) { N.rm = { x: clamp(+d.x || 0, MR, 1 - MR), y: clamp(+d.y || 0, MR, TH / 2 - MR) }; } return; }
        if (d.t === 's' && d.n === N.n) { N.last = d; N.age = 0; this.sc = d.sc; }
        else if (d.t === 'hit') sfx(400, 0.04, 0.05, 'square');
        else if (d.t === 'g' && d.n === N.n) { this.goalFx(d.w); }
        else if (d.t === 'end' && d.n === N.n) this.mpOver(d.w, d.why);
      },
      mpLeft(id) { const N = this.net; if (!N || N.role !== 'host' || N.over || id !== N.data.b) return; NET.bcast({ t: 'end', w: 0, why: N.names[1] + ' left', n: N.n }); this.mpOver(0, N.names[1] + ' left'); },
      mpLobby() { const N = this.net; if (N && !N.over) this.mpOver(-1, 'back to the lobby'); },
      mpEnd(reason) { const was = !!this.net; this.net = null; if (window.__mpGame === this) window.__mpGame = null; if (was) this.reset(); this.why = reason || ''; },
    };
    return Object.assign({
      sk, hold: true, title: 'Puck Rush', how: 'Drag your mallet in your half. Smack the puck into their goal. First to ' + WIN + '.', fsAspect: 0.66,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      pk: { x: 0.5, y: 0.8, vx: 0, vy: 0 }, m: [{ x: 0.5, y: 1.4, vx: 0, vy: 0 }, { x: 0.5, y: 0.2, vx: 0, vy: 0 }], tgt: null, sc: [0, 0], serve: 0, trail: [], sparks: [], wins: QG.load('puckrush', 0),
      geom() { this.tw = Math.min(this.w - 24, (this.h - 70) / TH); this.tx = (this.w - this.tw) / 2; this.ty = (this.h - this.tw * TH) / 2 + 6; },
      layout() { this.geom(); },
      flipView() { return this.net && this.net.side === 1; },
      toS(x, y) { if (this.flipView()) { x = 1 - x; y = TH - y; } return [this.tx + x * this.tw, this.ty + y * this.tw]; },
      toT(px, py) { let x = (px - this.tx) / this.tw, y = (py - this.ty) / this.tw; if (this.flipView()) { x = 1 - x; y = TH - y; } return [x, y]; },
      newGame() { this.geom(); this.sc = [0, 0]; this.m = [{ x: 0.5, y: 1.4, vx: 0, vy: 0 }, { x: 0.5, y: 0.2, vx: 0, vy: 0 }]; this.tgt = null; this.trail = []; this.sparks = []; this.servePk(Math.random() < 0.5 ? 0 : 1); },
      servePk(toward) { this.pk = { x: 0.5, y: toward === 0 ? TH * 0.62 : TH * 0.38, vx: 0, vy: 0 }; this.serve = 0.8; },
      reset() { this.newGame(); this.state = 'ready'; },
      enter() { if (this.net) return; if (this.state !== 'run') this.reset(); },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          const p = ptrPos(cv, e);
          if (!this.net && (this.state === 'ready' || this.state === 'dead')) { if (QG.hit(this.fbtn(), p)) { LOBBY.open(this); return; } if (QG.hit(this.cbtn(), p) && (this.state === 'ready' || this.dead > 0.6)) { this.why = ''; this.reset(); this.state = 'run'; JING('start'); } return; }
          if (this.net && this.state === 'dead') { if (this.dead > 0.6 && this.net.role === 'host') this.mpRematch(); return; }
          this.tgt = this.toT(p[0], p[1]); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
        });
        cv.addEventListener('pointermove', e => { if (this.tgt || e.pointerType === 'mouse') { const p = ptrPos(cv, e); this.tgt = this.toT(p[0], p[1]); } });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => { if (e.pointerType !== 'mouse') this.tgt = null; }));
      },
      myIdx() { return this.net && this.net.side === 1 ? 1 : 0; },
      moveMallet(mm, tx, ty, side, dt, maxv) {
        const lo = side === 0 ? TH / 2 + MR : MR, hi = side === 0 ? TH - MR : TH / 2 - MR; tx = clamp(tx, MR, 1 - MR); ty = clamp(ty, lo, hi);
        let dx = tx - mm.x, dy = ty - mm.y; const d = Math.hypot(dx, dy), mv = maxv * dt; if (d > mv) { dx *= mv / d; dy *= mv / d; }
        mm.vx = dx / Math.max(dt, 1e-3); mm.vy = dy / Math.max(dt, 1e-3); mm.x += dx; mm.y += dy;
      },
      goalFx(w) { this.shake = 0.6; const me = this.net ? Math.max(0, this.net.side) : 0; if (w === me) { sfx(660, 0.15, 0.06, 'sine'); setTimeout(() => sfx(990, 0.2, 0.05, 'sine'), 120); } else { this.flash = 0.4; sfx(150, 0.3, 0.06, 'sawtooth'); buzz(40); } const [x, y] = this.toS(0.5, w === 0 ? 0 : TH); QG.parts(this.sparks, x, y, 30, ['#ff2d6f', '#2de2ff', '#ffffff'], 400, 0.8); },
      physics(dt) {
        const P = this.pk; if (this.serve > 0) { this.serve -= dt; return -1; }
        const n = 4; let goal = -1;
        for (let s = 0; s < n && goal < 0; s++) {
          const st = dt / n; P.x += P.vx * st; P.y += P.vy * st; const f = Math.exp(-0.35 * st); P.vx *= f; P.vy *= f;
          if (P.x < PR) { P.x = PR; P.vx = Math.abs(P.vx) * 0.9; sfx(300, 0.02, 0.03); } if (P.x > 1 - PR) { P.x = 1 - PR; P.vx = -Math.abs(P.vx) * 0.9; sfx(300, 0.02, 0.03); }
          const inG = Math.abs(P.x - 0.5) < GW / 2 - PR * 0.3;
          if (P.y < PR) { if (inG) { if (P.y < -PR) goal = 0; } else { P.y = PR; P.vy = Math.abs(P.vy) * 0.9; sfx(300, 0.02, 0.03); } }
          if (P.y > TH - PR) { if (inG) { if (P.y > TH + PR) goal = 1; } else { P.y = TH - PR; P.vy = -Math.abs(P.vy) * 0.9; sfx(300, 0.02, 0.03); } }
          this.m.forEach(M => { const dx = P.x - M.x, dy = P.y - M.y, d = Math.hypot(dx, dy); if (d < PR + MR && d > 0) { const nx = dx / d, ny = dy / d; P.x = M.x + nx * (PR + MR); P.y = M.y + ny * (PR + MR); const rvx = P.vx - M.vx, rvy = P.vy - M.vy, vn = rvx * nx + rvy * ny; if (vn < 0) { P.vx -= 1.85 * vn * nx; P.vy -= 1.85 * vn * ny; sfx(420, 0.03, 0.05, 'square'); if (this.net && this.net.role === 'host') NET.bcast({ t: 'hit' }); } } });
          P.x = clamp(P.x, PR, 1 - PR); if (Math.abs(P.x - 0.5) >= GW / 2 - PR * 0.3) P.y = clamp(P.y, PR, TH - PR);
          const sp = Math.hypot(P.vx, P.vy), mx = 3.4; if (sp > mx) { P.vx *= mx / sp; P.vy *= mx / sp; }
        }
        return goal;
      },
      ai(dt) {
        const P = this.pk, M = this.m[1], lvl = Math.min(this.sc[0] + this.sc[1], 10), spd = 0.85 + lvl * 0.06; if ((P.y < TH / 2) !== this.aiSide) { this.aiSide = P.y < TH / 2; this.aiOff = rand(-0.12, 0.12); }
        let tx, ty; if (P.y < TH / 2 + 0.1 && (P.vy < 0.4 || P.y < M.y)) { if (P.y > M.y - 0.02) { tx = P.x + (P.x - 0.5) * 0.15; ty = P.y - PR - MR * 0.6; } else { tx = P.x + (P.x > M.x ? -1 : 1) * 0.15; ty = P.y - 0.15; } } else { tx = 0.5 + (P.x - 0.5) * 0.4 + (this.aiOff || 0) * 1.4; ty = 0.24; }
        this.moveMallet(M, tx, ty, 1, dt, P.vy < 0 && P.y < TH / 2 + 0.3 ? spd * 0.75 : spd);
      },
      tick(dt) {
        this.decay(dt); QG.stepParts(this.sparks, dt, 0); dt = Math.min(dt, 0.04);
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        const N = this.net, me = this.myIdx();
        if (this.tgt && (!N || N.side >= 0)) this.moveMallet(this.m[me], this.tgt[0], this.tgt[1], me, dt, 6); else { this.m[me].vx = 0; this.m[me].vy = 0; }
        if (N && N.role === 'client') {
          N.sendT -= dt; if (N.side === 1 && N.sendT <= 0) { N.sendT = 1 / 30; NET.send({ t: 'm', x: this.m[1].x, y: this.m[1].y }, true); }
          const S = N.last; if (S) { N.age += dt; const lead = Math.min(N.age, 0.2) * (S.sv > 0 ? 0 : 1); const tx = S.p[0] + S.p[2] * lead, ty = S.p[1] + S.p[3] * lead; this.pk.x += (tx - this.pk.x) * Math.min(1, dt * 22); this.pk.y += (ty - this.pk.y) * Math.min(1, dt * 22); if (Math.hypot(tx - this.pk.x, ty - this.pk.y) > 0.3) { this.pk.x = tx; this.pk.y = ty; } const o = this.m[0]; o.x += (S.m0[0] - o.x) * Math.min(1, dt * 18); o.y += (S.m0[1] - o.y) * Math.min(1, dt * 18); if (N.side < 0) { const o1 = this.m[1]; o1.x += (S.m1[0] - o1.x) * Math.min(1, dt * 18); o1.y += (S.m1[1] - o1.y) * Math.min(1, dt * 18); } this.serve = S.sv; }
          this.trail.push([this.pk.x, this.pk.y]); if (this.trail.length > 10) this.trail.shift(); return;
        }
        if (N) { const M = this.m[1], R = N.rm; M.vx = (R.x - N.rmp.x) / dt; M.vy = (R.y - N.rmp.y) / dt; M.x = R.x; M.y = R.y; N.rmp = { x: R.x, y: R.y }; } else this.ai(dt);
        const g = this.physics(dt); this.trail.push([this.pk.x, this.pk.y]); if (this.trail.length > 10) this.trail.shift();
        if (g >= 0) {
          this.sc[g]++; this.goalFx(g); if (N) NET.bcast({ t: 'g', w: g, n: N.n });
          if (this.sc[g] >= WIN) { if (N) { NET.bcast({ t: 's', n: N.n, p: [this.pk.x, this.pk.y, 0, 0], m0: [this.m[0].x, this.m[0].y], m1: [this.m[1].x, this.m[1].y], sc: this.sc, sv: 1 }); NET.bcast({ t: 'end', w: g, n: N.n }); this.mpOver(g); } else { this.state = 'dead'; this.dead = 0; if (g === 0) { this.wins++; QG.save('puckrush', this.wins); this.msg = 'You win ' + this.sc[0] + '-' + this.sc[1] + '!'; JING('win'); } else { this.msg = 'Computer wins ' + this.sc[1] + '-' + this.sc[0] + '.'; JING('over'); } this.score = this.wins; } return; }
          this.servePk(g === 0 ? 1 : 0);
        }
        if (N) { N.snapT -= dt; if (N.snapT <= 0) { N.snapT = 1 / 30; NET.bcast({ t: 's', n: N.n, p: [this.pk.x, this.pk.y, this.pk.vx, this.pk.vy], m0: [this.m[0].x, this.m[0].y], m1: [this.m[1].x, this.m[1].y], sc: this.sc, sv: this.serve }, true); } }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, tw = this.tw, tx = this.tx, ty = this.ty, N = this.net, fl = this.flipView(), me = N && N.side >= 0 ? N.side : 0, op = 1 - me;
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        QG.rr(c, tx - 8, ty - 8, tw + 16, tw * TH + 16, 26); c.fillStyle = '#0a1426'; c.fill();
        QG.rr(c, tx, ty, tw, tw * TH, 20); const g = c.createLinearGradient(0, ty, 0, ty + tw * TH); g.addColorStop(0, '#e8f6ff'); g.addColorStop(1, '#cfe9ff'); c.fillStyle = g; c.fill();
        c.fillStyle = 'rgba(30,80,140,.12)'; for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) { c.beginPath(); c.arc(tx + (i + 0.5) * tw / 9, ty + (j + 0.5) * tw * TH / 14, 1.4, 0, TAU); c.fill(); }
        c.strokeStyle = 'rgba(255,45,111,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(tx, ty + tw * TH / 2); c.lineTo(tx + tw, ty + tw * TH / 2); c.stroke(); c.beginPath(); c.arc(w / 2, ty + tw * TH / 2, tw * 0.14, 0, TAU); c.stroke();
        c.strokeStyle = 'rgba(45,140,255,.5)'; [0, TH].forEach(yy => { const [, sy] = this.toS(0.5, yy); c.beginPath(); c.arc(w / 2, sy, tw * 0.2, yy === (fl ? TH : 0) ? 0 : Math.PI, yy === (fl ? TH : 0) ? Math.PI : TAU); c.stroke(); });
        c.fillStyle = '#0a1426'; c.fillRect(w / 2 - tw * GW / 2, ty - 8, tw * GW, 10); c.fillRect(w / 2 - tw * GW / 2, ty + tw * TH - 2, tw * GW, 10);
        this.trail.forEach(([x, y], i) => { const [sx, sy] = this.toS(x, y); c.globalAlpha = i / this.trail.length * 0.3; c.fillStyle = '#ff2d6f'; c.beginPath(); c.arc(sx, sy, PR * tw * (0.5 + i / 20), 0, TAU); c.fill(); }); c.globalAlpha = 1;
        const [px, py] = this.toS(this.pk.x, this.pk.y); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(px + 2, py + 3, PR * tw, 0, TAU); c.fill(); c.fillStyle = '#1a1a2e'; c.beginPath(); c.arc(px, py, PR * tw, 0, TAU); c.fill(); c.strokeStyle = '#ff2d6f'; c.lineWidth = 2; c.beginPath(); c.arc(px, py, PR * tw * 0.65, 0, TAU); c.stroke();
        this.m.forEach((M, i) => { const [mx, my] = this.toS(M.x, M.y), col = (i === me) ? '#2de2ff' : '#ff2d6f', r = MR * tw; c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(mx + 3, my + 4, r, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(mx, my, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(mx, my, r * 0.62, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(mx, my, r * 0.4, 0, TAU); c.fill(); });
        QG.drawParts(c, this.sparks); c.restore();
        const nm = s => !N ? (s === 0 ? 'YOU' : 'CPU') : N.side === s ? 'YOU' : String(N.names[s] || '?').slice(0, 8).toUpperCase(), F = s => QG.F(s, '"Orbitron",sans-serif', 700);
        QG.T(c, nm(op) + '  ' + this.sc[op], tx + 14, ty + tw * TH / 2 - 22, F(14), '#ff2d6f', 'left'); QG.T(c, nm(me) + '  ' + this.sc[me], tx + 14, ty + tw * TH / 2 + 22, F(14), '#0a8fb0', 'left');
        if (this.state === 'run' && this.serve > 0) QG.T(c, 'READY', w / 2, ty + tw * TH / 2, F(18), 'rgba(10,20,38,.5)');
        if (!N) txt(c, 'WINS ' + this.wins, w - 16, ty + tw * TH / 2 - 22, 11, 'rgba(10,20,38,.45)', 'right', MONO);
        flashFx(c, this);
        if (N) { if (this.state === 'dead') veil(c, w, h, this.msg || 'Match over.', (N.why ? N.why + '. ' : '') + this.sc[me] + ' - ' + this.sc[op] + '. ' + (this.dead < 0.6 ? '' : N.role === 'host' ? 'Tap for a rematch.' : 'Waiting for the host...')); }
        else { if (this.state === 'ready') veil(c, w, h, 'Puck Rush', this.how); if (this.state === 'dead') veil(c, w, h, this.msg, 'Wins vs the computer: ' + this.wins); }
        this.drawFbtn(c);
      }
    }, MIX, online);
  }
  skin('puckrush', { bg: ['#0b1d3a', '#050b18'], pat: 'none', fg: '#ffffff', dim: '#9fc3e8', panel: '#102a52', pfg: '#ffffff', dark: true, line: '#2de2ff', lw: 0, r: 22, glow: 8, pal: ['#ff2d6f', '#2de2ff', '#ffffff', '#ffd23a'], good: '#2de2ff', bad: '#ff2d6f', font: '"Orbitron",sans-serif', fw: 700, fs: 0.9, mono: '"Space Grotesk",sans-serif', mw: 500, ms: 1, veil: 'rgba(5,11,24,.7)', vfg: '#ffffff', slide: '#050b18', sbgc: '#050b18', sfg: '#ffffff', sdim: '#9fc3e8', stag: '#2de2ff', tsize: 24, tfw: 700, tls: '.04em', frame: '' });
  NEW_SLIDES.push(mk(makePuck(SKINS.puckrush), 'Puck Rush', SKINS.puckrush, 'Arcade air hockey. Drag your mallet, bank it off the rails, slam it home. First to seven. Beat the computer or play a friend live.', '#airhockey #2player #arcade', 14.7e9, 3.6e9, 2.8e9, 'puck'));

