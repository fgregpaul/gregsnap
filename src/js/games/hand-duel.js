  /* ===== Hand Duel: rock, paper, shears, first to 3 (turnMP: picks stay hidden until both are in) ===== */
  function makeRps(sk) {
    const KEY = 'handduel', NM = ['ROCK', 'PAPER', 'SHEARS'], beats = (a, b) => (a === 0 && b === 2) || (a === 1 && b === 0) || (a === 2 && b === 1), WIN = 3;
    function hand(c, k, x, y, s, flip, col) {
      c.save(); c.translate(x, y); c.scale(s, flip ? -s : s);
      if (k === 0) { c.fillStyle = col || '#9aa0a8'; c.beginPath(); c.moveTo(-34, 10); c.bezierCurveTo(-40, -20, -10, -36, 8, -30); c.bezierCurveTo(32, -26, 40, 0, 32, 18); c.bezierCurveTo(22, 34, -26, 34, -34, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-8, -16, 12, 6, -0.4, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(4, -6); c.lineTo(14, 6); c.lineTo(8, 16); c.stroke(); }
      else if (k === 1) { c.rotate(-0.12); c.fillStyle = '#fffaf0'; c.fillRect(-28, -36, 56, 72); c.fillStyle = 'rgba(0,0,0,.08)'; c.beginPath(); c.moveTo(14, -36); c.lineTo(28, -22); c.lineTo(14, -22); c.fill(); c.strokeStyle = col || '#8ab4ff'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-20, -18 + i * 10); c.lineTo(20, -18 + i * 10); c.stroke(); } c.strokeStyle = '#ff8a8a'; c.beginPath(); c.moveTo(-14, -34); c.lineTo(-14, 34); c.stroke(); }
      else { c.strokeStyle = col || '#ff5d73'; c.lineWidth = 7; c.beginPath(); c.arc(-14, 24, 10, 0, TAU); c.arc(14, 24, 10, 0, TAU); c.stroke(); c.fillStyle = '#d7dde5'; c.save(); c.rotate(0.28); c.beginPath(); c.moveTo(-4, 12); c.lineTo(-6, -38); c.lineTo(4, -38); c.lineTo(4, 12); c.fill(); c.restore(); c.save(); c.rotate(-0.28); c.beginPath(); c.moveTo(4, 12); c.lineTo(6, -38); c.lineTo(-4, -38); c.lineTo(-4, 12); c.fill(); c.restore(); c.fillStyle = '#555'; c.beginPath(); c.arc(0, 8, 3.5, 0, TAU); c.fill(); }
      c.restore();
    }
    return Object.assign({
      sk, title: 'Hand Duel', how: 'Rock beats shears, shears beat paper, paper beats rock. First to 3. The computer learns your habits.', fsAspect: 0.66,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      picks: [null, null], wins: [0, 0], round: 0, show: null, hist: [], streak: QG.load(KEY, 0), btns: [], over: false,
      geom() { const w = this.w, h = this.h, bw = Math.min(100, (w - 40) / 3 - 8); this.btns = [0, 1, 2].map(i => ({ x: w / 2 + (i - 1) * (bw + 10) - bw / 2, y: h - bw - 40, w: bw, h: bw })); },
      layout() { this.geom(); },
      reset() { this.geom(); this.picks = [null, null]; this.wins = [0, 0]; this.round = 0; this.show = null; this.over = false; this.state = 'ready'; },
      enter() { if (this.net) return; if (this.state !== 'run') this.reset(); },
      first() { return this.round % 2; },
      choose(k, side) {
        if (this.over || this.picks[side] != null) return false; this.picks[side] = k;
        if (this.picks[0] != null && this.picks[1] != null) {
          const a = this.picks[0], b = this.picks[1], r = a === b ? -1 : beats(a, b) ? 0 : 1; if (r >= 0) this.wins[r]++;
          this.show = { a, b, r, t: 0 }; this.picks = [null, null]; this.round++; if (!this.net) this.hist.push(a); if (this.wins[0] >= WIN || this.wins[1] >= WIN) this.over = true;
        }
        return true;
      },
      cpuPick() { const H = this.hist; if (H.length < 2 || Math.random() < 0.35) return (Math.random() * 3) | 0; const last = H[H.length - 1], nxt = [0, 0, 0]; for (let i = 0; i < H.length - 1; i++) if (H[i] === last) nxt[H[i + 1]]++; const all = [0, 0, 0]; H.forEach(v => all[v]++); const sc = nxt.map((v, i) => v * 2 + all[i] + Math.random()); const guess = sc.indexOf(Math.max(...sc)); return (guess + 1) % 3; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.mpTap(cv, e)) return; if (this.state !== 'run' || (this.show && this.show.t < 1.6)) return; const p = ptrPos(cv, e);
          this.btns.forEach((b, k) => { if (!QG.hit(b, p)) return; if (this.net) { if (this.net.side >= 0 && this.picks[this.net.side] == null) { if (this.mpLocal({ h: k })) sfx(440, 0.04, 0.04, 'sine'); } } else if (!this.over) { sfx(440, 0.04, 0.04, 'sine'); this.choose(this.cpuPick(), 1); this.choose(k, 0); } });
        });
      },
      key(e) { if (e.type !== 'keydown') return false; const m = { Digit1: 0, Digit2: 1, Digit3: 2, KeyR: 0, KeyP: 1, KeyS: 2 }[e.code]; if (m == null) return false; if (this.state === 'run' && !this.net && !this.over && !(this.show && this.show.t < 1.6)) { this.choose(this.cpuPick(), 1); this.choose(m, 0); } return true; },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        const S = this.show; if (S) { const pt = S.t; S.t += dt; if (pt < 0.3 && S.t >= 0.3 || pt < 0.6 && S.t >= 0.6 || pt < 0.9 && S.t >= 0.9) sfx(220, 0.05, 0.05, 'square'); if (pt < 1.0 && S.t >= 1.0) { const me = this.net ? this.net.side : 0; sfx(S.r < 0 ? 330 : S.r === me ? 700 : 160, 0.15, 0.05, S.r === me ? 'sine' : 'sawtooth'); if (S.r >= 0 && S.r !== me && me >= 0) { this.shake = 0.4; buzz(30); } }
          if (S.t > 2.2 && this.over) { const W0 = this.wins[0] >= WIN ? 0 : 1; if (this.net) this.mpOver(W0, this.wins[0] + '-' + this.wins[1]); else { this.state = 'dead'; this.dead = 0; if (W0 === 0) { this.streak++; this.msg = 'You win ' + this.wins[0] + '-' + this.wins[1] + '!'; JING('win'); } else { this.streak = 0; this.msg = 'Computer wins ' + this.wins[1] + '-' + this.wins[0] + '.'; JING('over'); } QG.save(KEY, this.streak); this.score = this.streak; } this.show = null; } }
      },
      mpTurnSide() { return this.picks[this.first()] == null ? this.first() : 1 - this.first(); },
      mpDo(m, side) { return !!m && m.h >= 0 && m.h <= 2 && this.choose(m.h | 0, side); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, N = this.net, me = N && N.side >= 0 ? N.side : 0, op = 1 - me, F = s => QG.F(s, '"Bangers",sans-serif');
        const nm = s => !N ? (s === 0 ? 'YOU' : 'CPU') : N.side === s ? 'YOU' : String(N.names[s] || '?').slice(0, 10).toUpperCase();
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 8, 0);
        c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, h * 0.42); c.lineTo(w, h * 0.42); c.stroke();
        QG.T(c, nm(op), w / 2, 26, F(22), '#ffe66d'); for (let i = 0; i < WIN; i++) { c.fillStyle = i < this.wins[op] ? '#ffe66d' : 'rgba(255,255,255,.15)'; c.beginPath(); c.arc(w / 2 + (i - 1) * 20, 50, 6, 0, TAU); c.fill(); }
        QG.T(c, nm(me), w / 2, h * 0.42 + 26, F(22), '#7ae7c7'); for (let i = 0; i < WIN; i++) { c.fillStyle = i < this.wins[me] ? '#7ae7c7' : 'rgba(255,255,255,.15)'; c.beginPath(); c.arc(w / 2 + (i - 1) * 20, h * 0.42 + 50, 6, 0, TAU); c.fill(); }
        const S = this.show, s = Math.min(1.6, w / 240);
        if (S) { const bob = S.t < 1 ? Math.abs(Math.sin(S.t * Math.PI * 3)) * 18 : 0, rev = S.t >= 1, mv = me === 0 ? S.a : S.b, ov = me === 0 ? S.b : S.a;
          hand(c, rev ? ov : 0, w / 2, h * 0.22 + bob, s, true, '#ffe66d'); hand(c, rev ? mv : 0, w / 2, h * 0.62 - bob, s, false, '#7ae7c7');
          if (S.t < 1) QG.T(c, ['ROCK...', 'PAPER...', 'SHEARS...', 'SHOOT!'][Math.min(3, Math.floor(S.t / 0.3))], w / 2, h * 0.42, F(30), '#ffffff');
          else QG.T(c, S.r < 0 ? 'DRAW' : (S.r === me && N ? N.side >= 0 : S.r === me) ? NM[mv] + ' WINS!' : NM[ov] + ' WINS', w / 2, h * 0.42 - 2, F(32), S.r < 0 ? '#ffffff' : S.r === me ? '#7ae7c7' : '#ff6b6b');
        } else if (this.state === 'run') {
          const opPicked = this.picks[op] != null, myPicked = me >= 0 && this.picks[me] != null;
          QG.T(c, opPicked ? 'locked in 🔒' : N ? 'choosing...' : '', w / 2, h * 0.22, F(22), 'rgba(255,230,109,.7)');
          QG.T(c, myPicked ? 'locked in: ' + NM[this.picks[me]] : 'pick one ↓', w / 2, h * 0.62, F(24), 'rgba(122,231,199,.8)');
        }
        if (this.state === 'run') this.btns.forEach((b, k) => { const dis = (N && me >= 0 && this.picks[me] != null) || (S && S.t < 1.6); c.globalAlpha = dis ? 0.4 : 1; QG.rr(c, b.x, b.y, b.w, b.h, 18); c.fillStyle = '#2d2a5a'; c.fill(); c.strokeStyle = '#7ae7c7'; c.lineWidth = 2.5; c.stroke(); hand(c, k, b.x + b.w / 2, b.y + b.h * 0.44, b.w / 140, false); QG.T(c, NM[k], b.x + b.w / 2, b.y + b.h - 12, F(15), '#ffffff'); c.globalAlpha = 1; });
        c.restore();
        if (!N) txt(c, 'STREAK ' + this.streak, 14, h - 14, 11, 'rgba(255,255,255,.5)', 'left', MONO);
        if (N) this.mpVeil(); else QG.veil1(this, 'Win streak: ' + this.streak); this.drawFbtn(c);
      }
    }, MIX, turnMP('rps', 'Hand Duel'));
  }
  skin('handduel', { bg: ['#3d348b', '#1b1740'], pat: 'halftone', patc: 'rgba(255,255,255,.05)', fg: '#ffffff', dim: '#c8c3ff', panel: '#2d2a5a', pfg: '#ffffff', dark: true, line: '#7ae7c7', lw: 3, hard: 4, sh: '#0e0b26', r: 14, pal: ['#ff6b6b', '#7ae7c7', '#ffe66d', '#a29bfe'], good: '#7ae7c7', bad: '#ff6b6b', font: '"Bangers",sans-serif', fw: 400, fs: 1.2, mono: '"Rubik",sans-serif', mw: 600, ms: 0.95, veil: 'rgba(27,23,64,.72)', vfg: '#ffffff', slide: '#1b1740', sbgc: '#1b1740', sfg: '#ffffff', sdim: '#c8c3ff', stag: '#ffe66d', tsize: 32, tfw: 400, tls: '.03em', frame: '' });
  NEW_SLIDES.push(mk(makeRps(SKINS.handduel), 'Hand Duel', SKINS.handduel, 'Rock, paper, shears, first to three. The computer watches what you like to throw and plays against it. Or settle it properly with a friend.', '#rockpaperscissors #2player #mindgames', 11.9e9, 4.4e9, 3.1e9, 'rps'));

