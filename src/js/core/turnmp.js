  /* --- Drop Four (connect 4 vs the computer) --- */
  /* ===== turnMP: online 1v1 for turn-based games (Drop Four, Checkers, Fleet) on top of GregNet =====
     Host + first friend play (data.p[0] moves first; random the first match, swapped every rematch), anyone else watches.
     A game adds: mpTurnSide() -> 0/1 whose turn it is, mpDo(payload, side) -> true if that move was legal and applied,
     optional mpSetup() -> extra start data (host only) and mpInit() after reset(). Local moves go through mpLocal(payload).
     Each phone detects the end itself and calls mpOver(winnerSide | -1, why). */
  function turnMP(kind, label) {
    return {
      mp: true, mpKind: kind, mpMin: 2, mpSub: '1 vs 1, everyone else can watch', mpNote: label + ' is 1 vs 1: the first friend to join plays, anyone after that watches.', net: null, why: '',
      /* two buttons on the start / game-over screens: computer and friend. Taps anywhere else do nothing. */
      cbtn() { const bw = Math.min(220, this.w - 60), bh = 44; return { x: this.w / 2 - bw / 2, y: Math.min(this.h - bh * 2 - 30, this.h / 2 + 80), w: bw, h: bh }; },
      fbtn() { const c = this.cbtn(); return { x: c.x, y: c.y + c.h + 10, w: c.w, h: c.h }; },
      inFbtn(x, y) { if (this.net || (this.state !== 'ready' && this.state !== 'dead')) return false; const b = this.fbtn(); return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; },
      inCbtn(x, y) { if (this.net || (this.state !== 'ready' && this.state !== 'dead')) return false; const b = this.cbtn(); return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; },
      drawFbtn(c) {
        if (this.net || (this.state !== 'ready' && this.state !== 'dead')) return;
        const b = this.fbtn(), cb = this.cbtn(), sk = SK, inL = NET.s && NET.s.kind === kind, cf = sk.panel && sk.panel !== sk.pal[0] ? sk.panel : sk.pal[1] || '#333';
        box(c, cb.x, cb.y, cb.w, cb.h, { fill: cf, r: Math.min(sk.r, 12), hard: Math.min(sk.hard, 3), soft: 0 });
        txt(c, this.state === 'dead' ? 'PLAY AGAIN' : 'PLAY COMPUTER', this.w / 2, cb.y + cb.h / 2 + 5, 15, lum(cf) > 0.55 ? '#111' : '#fff', 'center');
        box(c, b.x, b.y, b.w, b.h, { fill: sk.pal[0], r: Math.min(sk.r, 12), hard: Math.min(sk.hard, 3), soft: 0 });
        txt(c, inL ? 'LOBBY ' + NET.s.code + ' (' + NET.s.players.length + ')' : 'PLAY A FRIEND', this.w / 2, b.y + b.h / 2 + 5, 15, lum(sk.pal[0]) > 0.55 ? '#111' : '#fff', 'center');
        if (this.why && this.state === 'ready') txt(c, this.why, this.w / 2, (this.whyY && this.whyY()) || b.y + 66, 12, sk.bad, 'center', MONO);
      },
      /* call first in pointerdown; true = the tap was used here */
      mpTap(cv, e) {
        const p = ptrPos(cv, e);
        if (this.inFbtn(p[0], p[1])) { LOBBY.open(this); return true; }
        if (this.net && this.state === 'dead') { if (this.dead > 0.6) this.mpRematch(); return true; }
        if (!this.net && (this.state === 'ready' || this.state === 'dead')) { if (this.inCbtn(p[0], p[1])) { this.why = ''; this.kick(); } return true; }
        return false;
      },
      mpBegin(data, me) {
        this.net = { role: me === 'h' ? 'host' : 'client', me, data, side: data.p.indexOf(me), names: data.names, n: data.n, seq: 0, over: false, why: '' };
        window.__mpGame = this; this.keep = false; this.reset(); if (this.mpInit) this.mpInit(data); this.state = 'run';
        try { JING('start'); } catch (_) {}
      },
      mpHostStart(players) {
        if (players.length < 2) return null;
        const n = ((this.net && this.net.n) || 0) + 1, a = players[0], b = players[1];
        const aFirst = n === 1 ? Math.random() < 0.5 : !(this.net && this.net.data.p[0] === a.id);
        const P = aFirst ? [a, b] : [b, a];
        const data = { p: [P[0].id, P[1].id], names: [P[0].name, P[1].name], n, x: this.mpSetup ? this.mpSetup() : null };
        this.mpBegin(JSON.parse(JSON.stringify(data)), 'h'); return data;
      },
      mpClientStart(data, me) { this.mpBegin(data, me); },
      mpRematch() { if (this.net && this.net.role === 'host' && NET.s) { const d = this.mpHostStart(NET.s.players); if (d) NET.start(d); } },
      oppName() { const N = this.net; return N ? N.names[N.side === 0 ? 1 : 0] || 'friend' : ''; },
      turnName() { const N = this.net, s = this.mpTurnSide(); return !N ? '' : s === N.side ? 'Your move' : (N.names[s] || 'friend') + '\'s move'; },
      mpLocal(m) {
        const N = this.net; if (!N || N.side < 0 || N.over || this.state !== 'run' || this.mpTurnSide() !== N.side) return false;
        const s = N.seq; if (!this.mpDo(m, N.side)) return false; N.seq++;
        const d = { t: 'mv', n: N.n, s, m }; if (N.role === 'host') NET.bcast(d); else NET.send(d); return true;
      },
      mpOver(side, why) {
        const N = this.net; if (!N || N.over) return; N.over = true; N.why = why || '';
        this.over = true; this.state = 'dead'; this.dead = 0;
        this.msg = side < 0 ? (why || 'Draw.') : N.side < 0 ? (N.names[side] || 'someone') + ' wins!' : side === N.side ? 'You win!' : 'You lose.';
        if (side < 0) N.why = '';
        try { JING(side === N.side ? 'win' : 'over'); } catch (_) {}
      },
      mpVeil() { const N = this.net; if (this.state === 'dead') veil(this.ctx, this.w, this.h, this.msg || 'Game over.', (N.why ? N.why + '. ' : '') + (this.dead < 0.6 ? '' : N.role === 'host' ? 'Tap for a rematch.' : 'Waiting for the host...')); },
      mpMsg(from, d) {
        const N = this.net; if (!N || !d || typeof d !== 'object' || d.n !== N.n) return;
        if (d.t === 'mv') {
          if (d.s !== N.seq || N.over) return; const side = this.mpTurnSide();
          if (N.role === 'host' && from !== N.data.p[side]) return;
          if (this.mpDo(d.m, side)) { N.seq++; if (N.role === 'host') NET.bcast(d); }
        } else if (d.t === 'gone' && N.role !== 'host') this.mpOver(d.w, d.why);
      },
      mpLeft(id) {
        const N = this.net; if (!N || N.role !== 'host' || N.over) return; const i = N.data.p.indexOf(id); if (i < 0) return;
        const why = (N.names[i] || 'they') + ' left'; NET.bcast({ t: 'gone', w: 1 - i, why, n: N.n }); this.mpOver(1 - i, why);
      },
      mpLobby() { if (this.net && !this.net.over) this.mpOver(-1, 'Back to the lobby.'); },
      mpEnd(reason) { const was = !!this.net; this.net = null; if (window.__mpGame === this) window.__mpGame = null; if (was) this.reset(); this.why = reason || ''; },
    };
  }

