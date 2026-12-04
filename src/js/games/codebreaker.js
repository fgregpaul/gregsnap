  /* ===== Codebreaker: crack the 4-colour code (inspired by the classic code-guessing board game) ===== */
  function makeCode(sk) {
    const KEY = 'codebreaker', C = ['#ff5252', '#ffb300', '#ffee58', '#4caf50', '#29b6f6', '#ab47bc'], ROWS = 10;
    return Object.assign({
      sk, title: 'Codebreaker', how: 'Crack the 4-colour code in 10 tries. ● = right colour in the right spot, ○ = right colour, wrong spot. Colours can repeat.', fsAspect: 0.7,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      code: [], rows: [], cur: [], solvedT: 0, open: 0, pal: [], btns: {},
      geom() { const w = this.w, h = this.h; this.rh = Math.floor(Math.min(42, (h - 230) / ROWS)); this.pr = this.rh * 0.36; this.top = 96; this.x0 = w / 2 - this.rh * 2.6; const pr = Math.min(22, (w - 40) / 14); this.pal = C.map((_, i) => ({ x: w / 2 + (i - 2.5) * (pr * 2 + 10) - pr, y: h - 112, w: pr * 2, h: pr * 2 })); this.btns = { del: { x: w / 2 - 125, y: h - 60, w: 110, h: 42 }, go: { x: w / 2 + 15, y: h - 60, w: 110, h: 42 } }; },
      layout() { this.geom(); },
      reset() { this.geom(); this.score = 0; this.floats = []; this.newCode(); this.state = 'ready'; },
      newCode() { this.code = [0, 1, 2, 3].map(() => (Math.random() * 6) | 0); this.rows = []; this.cur = []; this.solvedT = 0; this.open = 0; },
      enter() { if (this.state !== 'run') this.reset(); },
      grade(g) { let b = 0, wv = 0; const ca = [], ga = []; for (let i = 0; i < 4; i++) { if (g[i] === this.code[i]) b++; else { ca.push(this.code[i]); ga.push(g[i]); } } ga.forEach(v => { const k = ca.indexOf(v); if (k >= 0) { wv++; ca.splice(k, 1); } }); return [b, wv]; },
      submit() {
        if (this.cur.length < 4 || this.solvedT) return; const g = this.cur.slice(), r = this.grade(g); this.rows.push({ g, r }); this.cur = [];
        if (r[0] === 4) { const pts = ROWS + 1 - this.rows.length; this.score += pts; this.solvedT = 0.01; this.open = 0; this.floats.push({ t: 'CRACKED +' + pts, x: this.w / 2, y: this.h * 0.5, age: 0, c: 'good' }); JING('win'); return; }
        sfx(300 + r[0] * 120 + r[1] * 40, 0.08, 0.04, 'square');
        if (this.rows.length >= ROWS) { this.open = 0.01; QG.over(this, KEY); this.msg = 'Vault stays shut.'; }
      },
      tap(p) {
        if (this.solvedT) { if (this.solvedT > 0.8) this.newCode(); return; }
        for (let i = 0; i < 6; i++) if (QG.hit(this.pal[i], [p[0], p[1]]) || Math.hypot(p[0] - this.pal[i].x - this.pal[i].w / 2, p[1] - this.pal[i].y - this.pal[i].h / 2) < this.pal[i].w * 0.7) { if (this.cur.length < 4) { this.cur.push(i); sfx(400 + i * 60, 0.04, 0.03, 'sine'); } return; }
        if (QG.hit(this.btns.del, p)) { this.cur.pop(); return; } if (QG.hit(this.btns.go, p)) { this.submit(); return; }
        const r = this.rows.length, y = this.top + r * this.rh; if (p[1] > y && p[1] < y + this.rh) { const k = Math.floor((p[0] - this.x0) / (this.rh * 1.05)); if (k >= 0 && k < this.cur.length) this.cur.splice(k, 1); }
      },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.state === 'run') this.tap(ptrPos(cv, e)); }); },
      key(e) { if (e.type !== 'keydown') return false; const d = /^Digit([1-6])$/.exec(e.code); if (d) { if (this.state === 'run' && this.cur.length < 4 && !this.solvedT) this.cur.push(+d[1] - 1); return true; } if (e.code === 'Backspace') { this.cur.pop(); return true; } if (e.code === 'Enter' || e.code === 'Space') { if (!this.kick()) { if (this.solvedT > 0.8) this.newCode(); else this.submit(); } return true; } return false; },
      tick(dt) { this.decay(dt); if (this.solvedT) this.solvedT += dt; if (this.open) this.open += dt; if (this.state === 'dead') this.dead += dt; },
      peg(c, x, y, r, col) { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = g; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1; },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, rh = this.rh, x0 = this.x0, pr = this.pr, F = s => QG.F(s, '"Chakra Petch",sans-serif', 700);
        QG.T(c, 'VAULT #' + String(1000 + this.score * 7 + this.rows.length).slice(-4), w / 2, 30, F(20), '#e8d9a8');
        const show = this.solvedT || this.open; for (let i = 0; i < 4; i++) { const x = x0 + i * rh * 1.05 + rh / 2; QG.rr(c, x - rh * 0.45, 52, rh * 0.9, rh * 0.9, 6); c.fillStyle = '#0d1a14'; c.fill(); if (show) this.peg(c, x, 52 + rh * 0.45, pr, C[this.code[i]]); else QG.T(c, '?', x, 52 + rh * 0.47, F(rh * 0.5), '#5d7a64'); }
        QG.T(c, 'SCORE ' + this.score, x0 + rh * 4.4 + 8, 52 + rh * 0.45, F(13), '#e8d9a8', 'left');
        for (let r = 0; r < ROWS; r++) {
          const y = this.top + r * rh, R = this.rows[r], act = r === this.rows.length && !this.solvedT && this.state === 'run';
          QG.rr(c, x0 - 10, y + 2, rh * 5.6, rh - 4, 8); c.fillStyle = act ? 'rgba(232,217,168,.16)' : 'rgba(0,0,0,.18)'; c.fill();
          QG.T(c, String(r + 1), x0 - 18, y + rh / 2, F(10), '#5d7a64', 'right');
          for (let i = 0; i < 4; i++) { const x = x0 + i * rh * 1.05 + rh / 2, v = R ? R.g[i] : act ? this.cur[i] : null; if (v != null) this.peg(c, x, y + rh / 2, pr, C[v]); else { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x, y + rh / 2, pr * 0.45, 0, TAU); c.fill(); } }
          const fx = x0 + rh * 4.35; for (let k = 0; k < 4; k++) { const px = fx + (k % 2) * rh * 0.32, py = y + rh / 2 + (k < 2 ? -1 : 1) * rh * 0.16, kind = R ? (k < R.r[0] ? 2 : k < R.r[0] + R.r[1] ? 1 : 0) : 0; c.beginPath(); c.arc(px, py, rh * 0.1, 0, TAU); if (kind === 2) { c.fillStyle = '#f5f0e0'; c.fill(); } else if (kind === 1) { c.strokeStyle = '#f5f0e0'; c.lineWidth = 1.6; c.stroke(); } else { c.fillStyle = 'rgba(0,0,0,.35)'; c.fill(); } }
        }
        this.pal.forEach((b, i) => this.peg(c, b.x + b.w / 2, b.y + b.h / 2, b.w / 2, C[i]));
        QG.btn(c, this.btns.del, '⌫ Erase', { fill: '#2d4a3a', fg: '#e8d9a8', font: F(14), r: 8 }); QG.btn(c, this.btns.go, 'Try ▶', { fill: this.cur.length === 4 ? '#c9a646' : '#2d4a3a', fg: this.cur.length === 4 ? '#1a140a' : '#7b9583', font: F(14), r: 8 });
        drawFloats(c, this);
        if (this.solvedT > 0.8) QG.T(c, 'tap for the next vault', w / 2, h - 140 - 12, QG.F(12, '"DM Mono",monospace'), '#e8d9a8');
        endVeil(this);
      }
    }, MIX);
  }
  skin('codebreaker', { bg: ['#1e3528', '#10201a'], pat: 'grid', patc: 'rgba(232,217,168,.04)', fg: '#e8d9a8', dim: '#7b9583', panel: '#16291f', pfg: '#e8d9a8', dark: true, line: '#c9a646', lw: 2, r: 6, pal: ['#c9a646', '#4caf50', '#ff5252', '#29b6f6'], good: '#c9a646', bad: '#ff5252', font: '"Chakra Petch",sans-serif', fw: 700, fs: 1, mono: '"DM Mono",monospace', mw: 500, ms: 0.95, veil: 'rgba(16,32,26,.78)', vfg: '#e8d9a8', slide: '#10201a', sbgc: '#10201a', sfg: '#e8d9a8', sdim: '#9fb5a5', stag: '#c9a646', tsize: 26, tfw: 700, tls: '.03em', frame: '' });
  NEW_SLIDES.push(mk(makeCode(SKINS.codebreaker), 'Codebreaker', SKINS.codebreaker, 'Crack the vault. Guess the four-colour code, read the clicks, and close in on it. Ten tries per vault, fewer tries means more points.', '#logic #codebreaking #brainteaser', 6.8e9, 1.9e9, 0.7e9, 'code'));

