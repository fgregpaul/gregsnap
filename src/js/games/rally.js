  /* ===== stage 3: five more 2D games ===== */

  /* --- pong: Rally --- */
  function makePong(sk, opt) {
    const R = 7, WIN = 7;
    const online = opt && opt.mp ? {
      mp: true, mpKind: 'pong', mpMin: 2, mpSub: '1 vs 1, everyone else can watch', mpNote: 'Rally is 1 vs 1: the first friend to join plays, anyone after that watches. First to ' + WIN + ' wins.', net: null,
      /* the friend button on the title screen */
      /* two buttons on the start / game-over screens: computer and friend. Taps anywhere else do nothing. */
      cbtn() { const bw = Math.min(220, this.w - 60), bh = 44; return { x: this.w / 2 - bw / 2, y: Math.min(this.h - bh * 2 - 30, this.h / 2 + 80), w: bw, h: bh }; },
      fbtn() { const c = this.cbtn(); return { x: c.x, y: c.y + c.h + 10, w: c.w, h: c.h }; },
      inFbtn(x, y) { if (this.net || (this.state !== 'ready' && this.state !== 'dead')) return false; const b = this.fbtn(); return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; },
      inCbtn(x, y) { if (this.net || (this.state !== 'ready' && this.state !== 'dead')) return false; const b = this.cbtn(); return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; },
      drawFbtn(c) {
        if (this.net || (this.state !== 'ready' && this.state !== 'dead')) return;
        const b = this.fbtn(), cb = this.cbtn(), sk = SK, inL = NET.s && NET.s.kind === 'pong', cf = sk.panel && sk.panel !== sk.pal[0] ? sk.panel : sk.pal[1] || '#333';
        box(c, cb.x, cb.y, cb.w, cb.h, { fill: cf, r: Math.min(sk.r, 12), hard: Math.min(sk.hard, 3), soft: 0 });
        txt(c, this.state === 'dead' ? 'PLAY AGAIN' : 'PLAY COMPUTER', this.w / 2, cb.y + cb.h / 2 + 5, 15, lum(cf) > 0.55 ? '#111' : '#fff', 'center');
        box(c, b.x, b.y, b.w, b.h, { fill: sk.pal[0], r: Math.min(sk.r, 12), hard: Math.min(sk.hard, 3), soft: 0 });
        txt(c, inL ? 'LOBBY ' + NET.s.code + ' (' + NET.s.players.length + ')' : 'PLAY A FRIEND', this.w / 2, b.y + b.h / 2 + 5, 15, lum(sk.pal[0]) > 0.55 ? '#111' : '#fff', 'center');
      },
      mpBegin(data, me) {
        const N = this.net = { role: me === 'h' ? 'host' : 'client', me, data, side: data.a === me ? 0 : data.b === me ? 1 : -1, names: data.names, sc: [0, 0], n: data.n, opx: 0.5, snapT: 0, sendT: 0, over: false };
        window.__mpGame = this; this.geom(); this.px = this.w / 2; this.ax = this.w / 2; this.floats = []; this.score = 0;
        if (N.role === 'host') { this.bx = this.w / 2; this.by = this.h / 2; this.mpServe(1); } else { this.bx = this.w / 2; this.by = this.h / 2; this.vx = 0; this.vy = 0; this.serveT = 1; }
        this.state = 'run'; try { JING('start'); } catch (_) {}
      },
      mpHostStart(players) {
        if (players.length < 2) return null;
        const n = ((this.net && this.net.n) || 0) + 1, a = players[0], b = players[1];
        const data = { a: a.id, b: b.id, names: [a.name, b.name], n };
        this.mpBegin(data, 'h'); return data;
      },
      mpClientStart(data, me) { this.mpBegin(data, me); },
      mpRematch() { if (this.net && this.net.role === 'host' && NET.s) { const d = this.mpHostStart(NET.s.players); if (d) NET.start(d); } },
      /* host coordinates: side 0 (host) is the bottom paddle, side 1 the top one. Each player sees their own paddle at the bottom. */
      mpServe(dir) { const N = this.net; this.bx = this.w / 2; this.by = this.h / 2; const sp = 300 + Math.min(N.sc[0] + N.sc[1], 14) * 14, a = rand(-0.5, 0.5); this.vx = Math.sin(a) * sp; this.vy = Math.cos(a) * sp * dir; this.serveT = 1; N.rally = 0; },
      mpPoint(side) {
        const N = this.net; N.sc[side]++; sfx(side === Math.max(0, N.side) ? 700 : 160, 0.2, 0.06, side === Math.max(0, N.side) ? 'square' : 'sawtooth');
        NET.bcast({ t: 'pt', sc: N.sc, n: N.n });
        if (N.sc[side] >= WIN) { NET.bcast({ t: 'end', w: side, n: N.n }); this.mpOver(side); return; }
        this.mpServe(side === 0 ? -1 : 1);
      },
      mpOver(side, why) {
        const N = this.net; if (!N || N.over) return; N.over = true; N.winner = side; N.why = why || '';
        this.state = 'dead'; this.dead = 0;
        this.msg = side < 0 ? 'Match over.' : N.side < 0 ? N.names[side] + ' wins!' : side === N.side ? 'You win!' : 'You lose.';
        try { JING(side === N.side ? 'win' : 'over'); } catch (_) {}
      },
      mpTick(dt) {
        const N = this.net; this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        const W = this.w, H = this.h;
        if (N.role === 'host') {
          this.ax += (N.opx * W - this.ax) * Math.min(1, dt * 20); this.ax = clamp(this.ax, this.pw / 2, W - this.pw / 2);
          if (this.serveT > 0) this.serveT -= dt;
          else for (let s = 0; s < 3; s++) {
            this.bx += this.vx * dt / 3; this.by += this.vy * dt / 3;
            if (this.bx < R) { this.bx = R; this.vx = Math.abs(this.vx); } if (this.bx > W - R) { this.bx = W - R; this.vx = -Math.abs(this.vx); }
            const spd = Math.hypot(this.vx, this.vy), n = Math.min(900, spd * 1.05);
            if (this.vy > 0 && this.by + R >= this.py && this.by + R <= this.py + 18 && Math.abs(this.bx - this.px) <= this.pw / 2 + R) {
              const t = clamp((this.bx - this.px) / (this.pw / 2), -1, 1), a = -Math.PI / 2 + t * 1.0;
              this.vx = Math.cos(a) * n; this.vy = Math.sin(a) * n; this.by = this.py - R; sfx(380, 0.05, 0.05); NET.bcast({ t: 'hit' });
            } else if (this.vy < 0 && this.by - R <= this.ay + 14 && this.by - R >= this.ay - 8 && Math.abs(this.bx - this.ax) <= this.pw / 2 + R) {
              const t = clamp((this.bx - this.ax) / (this.pw / 2), -1, 1), a = Math.PI / 2 - t * 1.0;
              this.vx = Math.cos(a) * n; this.vy = Math.sin(a) * n; this.by = this.ay + 14 + R; sfx(300, 0.05, 0.04); NET.bcast({ t: 'hit' });
            }
            if (this.by < -20) { this.mpPoint(0); break; }
            if (this.by > H + 20) { this.mpPoint(1); this.flash = 0.45; this.shake = 0.7; buzz(40); break; }
          }
          N.snapT -= dt;
          if (N.snapT <= 0) { N.snapT = 1 / 30; NET.bcast({ t: 's', x: this.bx / W, y: this.by / H, vx: this.vx / W, vy: this.vy / H, p0: this.px / W, p1: this.ax / W, st: this.serveT }, true); }
        } else {
          /* client: own paddle is local, the ball runs ahead of the last snapshot */
          N.sendT -= dt; if (N.side === 1 && N.sendT <= 0) { N.sendT = 1 / 30; NET.send({ t: 'p', x: 1 - this.px / W }, true); }
          const S = N.last; if (!S) return;
          const fl = N.side === 1; N.age = (N.age || 0) + dt;
          const lead = Math.min(N.age, 0.25), mv = S.st > 0 ? 0 : 1;
          let x = S.x + S.vx * lead * mv, y = S.y + S.vy * lead * mv;
          const r = R / W; if (x < r) x = 2 * r - x; if (x > 1 - r) x = 2 * (1 - r) - x;
          const tx = (fl ? 1 - x : x) * W, ty = (fl ? 1 - y : y) * H;
          this.bx += (tx - this.bx) * Math.min(1, dt * 25); this.by += (ty - this.by) * Math.min(1, dt * 25);
          if (Math.abs(tx - this.bx) > W * 0.3 || Math.abs(ty - this.by) > H * 0.3) { this.bx = tx; this.by = ty; }
          const opp = fl ? 1 - S.p0 : S.p1; this.ax += (opp * W - this.ax) * Math.min(1, dt * 18);
          if (N.side < 0) this.px += (S.p0 * W - this.px) * Math.min(1, dt * 18);
          this.serveT = S.st;
        }
      },
      mpMsg(from, d) {
        const N = this.net; if (!N || !d || typeof d !== 'object') return;
        if (N.role === 'host') { if (d.t === 'p' && from === N.data.b) N.opx = clamp(+d.x || 0, 0, 1); return; }
        if (d.t === 's') { N.last = d; N.age = 0; }
        else if (d.t === 'hit') sfx(340, 0.05, 0.045);
        else if (d.t === 'pt' && d.n === N.n) { const mine = N.side < 0 ? -1 : N.side; const was = N.sc.slice(); N.sc = d.sc; const who = d.sc[0] > was[0] ? 0 : 1; if (mine >= 0 && who !== mine) { this.flash = 0.45; this.shake = 0.7; buzz(40); sfx(160, 0.2, 0.06, 'sawtooth'); } else sfx(700, 0.2, 0.06, 'square'); }
        else if (d.t === 'end' && d.n === N.n) this.mpOver(d.w, d.why);
      },
      mpLeft(id) {
        const N = this.net; if (!N || N.role !== 'host' || N.over || id !== N.data.b) return;
        NET.bcast({ t: 'end', w: 0, why: N.names[1] + ' left', n: N.n }); this.mpOver(0, N.names[1] + ' left');
      },
      mpLobby() { const N = this.net; if (N && !N.over) this.mpOver(-1, 'back to the lobby'); },
      mpEnd(reason) { const was = !!this.net; this.net = null; if (window.__mpGame === this) window.__mpGame = null; if (was) this.reset(); this.why = reason || ''; },
      mpDraw(c) {
        const N = this.net, sk = SK, me = N.side < 0 ? 0 : N.side, op = 1 - me;
        txt(c, (N.side < 0 ? N.names[0] : 'YOU') + ' ' + N.sc[me], 14, this.h - 10, 12, sk.fg, 'left', MONO);
        txt(c, N.names[op] + ' ' + N.sc[op], 14, 24, 12, sk.fg, 'left', MONO);
        txt(c, 'FIRST TO ' + WIN, this.w - 14, 24, 11, sk.dim, 'right', MONO);
        if (this.state === 'run' && this.serveT > 0) txt(c, String(Math.ceil(this.serveT * 3)), this.w / 2, this.h / 2 - 24, 28, sk.fg, 'center');
        if (this.state === 'dead') veil(c, this.w, this.h, this.msg || 'Match over.', (N.why ? N.why + '. ' : '') + N.sc[me] + ' - ' + N.sc[op] + '. ' + (this.dead < 0.6 ? '' : N.role === 'host' ? 'Tap for a rematch.' : 'Waiting for the host...'));
      },
    } : {};
    return Object.assign({
      sk, hold: true, title: 'Rally', how: 'Drag to move. Return every shot.',
      state: 'ready', score: 0, best: 0, lives: 3, dead: 0, shake: 0, flash: 0, floats: [], px: 0, ax: 0, bx: 0, by: 0, vx: 0, vy: 0, serveT: 0, down: false,
      geom() { this.pw = Math.max(70, this.w * 0.24); this.py = this.h - 40; this.ay = 44; },
      layout() { this.geom(); this.px = clamp(this.px || this.w / 2, this.pw / 2, this.w - this.pw / 2); },
      serve(dir) { this.bx = this.w / 2; this.by = this.h / 2; const sp = 300 + Math.min(this.score, 30) * 8, a = rand(-0.5, 0.5); this.vx = Math.sin(a) * sp; this.vy = Math.cos(a) * sp * (dir || 1); this.serveT = 0.8; },
      reset() { this.geom(); this.px = this.w / 2; this.ax = this.w / 2; this.score = 0; this.lives = 3; this.floats = []; this.serve(1); this.state = 'ready'; },
      enter() { if (this.net) return; this.reset(); },
      move(x) { this.px = clamp(x, this.pw / 2, this.w - this.pw / 2); },
      swipe(d) { if (this.net) { if (this.state === 'dead' && this.dead > 0.6) this.mpRematch(); else if (this.net.side >= 0) this.move(this.px + d * this.w * 0.12); return; } if (!this.kick()) this.move(this.px + d * this.w * 0.12); },
      bind(cv) {
        const at = e => { if (!this.net || this.net.side >= 0) this.move(e.clientX - cv.getBoundingClientRect().left); };
        cv.addEventListener('pointerdown', e => {
          if (this.mp && !this.net && (this.state === 'ready' || this.state === 'dead')) { const p = ptrPos(cv, e); if (this.inFbtn(p[0], p[1])) LOBBY.open(this); else if (this.inCbtn(p[0], p[1])) this.kick(); return; }
          if (this.net) { if (this.state === 'dead') { if (this.dead > 0.6) this.mpRematch(); return; } this.down = true; at(e); return; }
          if (this.kick()) return; this.down = true; at(e);
        });
        cv.addEventListener('pointermove', e => { if (this.down || e.pointerType === 'mouse') at(e); });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { this.down = false; }));
      },
      tick(dt) {
        if (this.net) { this.mpTick(dt); return; }
        if (this.state === 'run') this.why = '';
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        const sp = 150 + Math.min(this.score, 40) * 6, tgt = this.vy < 0 ? this.bx : this.w / 2, err = Math.sin(performance.now() / 700) * Math.min(60, 10 + this.score * 1.2);
        this.ax = clamp(this.ax + clamp(tgt + err - this.ax, -sp * dt, sp * dt), this.pw / 2, this.w - this.pw / 2);
        if (this.serveT > 0) { this.serveT -= dt; return; }
        for (let s = 0; s < 3; s++) {
          this.bx += this.vx * dt / 3; this.by += this.vy * dt / 3;
          if (this.bx < R) { this.bx = R; this.vx = Math.abs(this.vx); } if (this.bx > this.w - R) { this.bx = this.w - R; this.vx = -Math.abs(this.vx); }
          const spd = Math.hypot(this.vx, this.vy);
          if (this.vy > 0 && this.by + R >= this.py && this.by + R <= this.py + 18 && Math.abs(this.bx - this.px) <= this.pw / 2 + R) {
            const t = clamp((this.bx - this.px) / (this.pw / 2), -1, 1), a = -Math.PI / 2 + t * 1.0, n = Math.min(760, spd * 1.04);
            this.vx = Math.cos(a) * n; this.vy = Math.sin(a) * n; this.by = this.py - R; this.score++; sfx(380, 0.05, 0.05);
            this.floats.push({ t: '+1', x: this.bx, y: this.py - 26, age: 0, c: 'good' });
          } else if (this.vy < 0 && this.by - R <= this.ay + 14 && this.by - R >= this.ay - 8 && Math.abs(this.bx - this.ax) <= this.pw / 2 + R) {
            const t = clamp((this.bx - this.ax) / (this.pw / 2), -1, 1), a = Math.PI / 2 - t * 1.0;
            this.vx = Math.cos(a) * spd; this.vy = Math.sin(a) * spd; this.by = this.ay + 14 + R; sfx(300, 0.05, 0.04);
          }
          if (this.by < -20) { this.score += 3; this.floats.push({ t: 'POINT +3', x: this.w / 2, y: this.h * 0.3, age: 0, c: 'good' }); sfx(700, 0.2, 0.06); this.serve(1); return; }
          if (this.by > this.h + 20) { this.lives--; this.flash = 0.45; this.shake = 0.7; sfx(150, 0.25, 0.06, 'sawtooth'); buzz(40); if (this.lives <= 0) this.finish(); else this.serve(-1); return; }
        }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK;
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        c.fillStyle = sk.dim; c.globalAlpha = 0.5; for (let x = 8; x < w; x += 22) c.fillRect(x, h / 2 - 1.5, 11, 3); c.globalAlpha = 1;
        const pad = (x, y, f) => box(c, x - this.pw / 2, y, this.pw, 14, { fill: f, r: Math.min(sk.r, 7), hard: Math.min(sk.hard, 3), soft: 0 });
        pad(this.ax, this.ay, sk.pal[1]); pad(this.px, this.py, sk.pal[0]);
        dot(c, this.bx, this.by, R, sk.fg, { lw: 0 });
        drawFloats(c, this);
        c.restore();
        if (this.net) { flashFx(c, this); this.mpDraw(c); return; }
        hud(c, this, 'SCORE', this.lives, 3);
        flashFx(c, this); endVeil(this);
        if (this.mp) { if (this.why && this.state === 'ready') txt(c, this.why, this.w / 2, this.fbtn().y + 66, 12, SK.bad, 'center', MONO); this.drawFbtn(c); }
      }
    }, MIX, online);
  }

