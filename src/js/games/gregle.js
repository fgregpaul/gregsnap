  /* ===== stage 4b: gregle, blockfall, sweeper, drop four, void run ===== */
  const ptrPos = (cv, e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  /* --- Gregle --- */
  const GWORDS = ('APPLE BRAVE CRANE DRIVE EAGLE FLAME GHOST HOUSE IMAGE JOLLY KNIFE LEMON MANGO NIGHT OCEAN PIANO QUEEN RIVER SUGAR TIGER UNCLE VIVID WATER YACHT ZEBRA ' +
    'BEACH BLOOM BREAD CANDY CHAIR CLOUD DANCE DREAM EARTH FIELD FRUIT GLASS GRAPE HEART JUICE LIGHT MONEY MUSIC PAPER PARTY PEACE PLANT QUIET ROBOT SMILE STONE STORM SWEET TABLE TRAIN WORLD YOUNG ' +
    'ALARM BADGE BLAST BRUSH CABIN CLIMB COAST CROWN DAISY ELBOW FEAST FLOOR GIANT GRAIN HAPPY HONEY JEWEL KAYAK LASER LUNCH MAPLE NOBLE OLIVE PANDA PEARL PLAZA QUILT RADIO SALAD SCOUT SHARK SLEEP SOLAR SPICE TOAST TOWER UNITY VALVE WAGON ' +
    'VIRAL LIKES SHARE VIDEO CLOUT GAMES LEVEL SCORE CRATE SPINS STARS ORBIT PIXEL FEEDS POSTS TRENDS'.replace('TRENDS', 'REELS')).split(' ');
  function makeGregle(sk) {
    const KB = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
    return Object.assign({
      sk, hold: true, title: 'Gregle', how: 'Guess the 5-letter word in 6 tries.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], word: '', rows: [], cur: '', ks: {}, rowShake: 0, rev: 0, revRow: -1, keep: false, keys: [], pend: null,
      geom() {
        const w = this.w, h = this.h; const kh = Math.min(46, (h * 0.22) / 3), kw = Math.min(34, (w - 28) / 10 - 3), gap = 5;
        this.keys = []; const top = h - (kh + gap) * 3 - 8;
        KB.forEach((row, ri) => {
          const items = row.split('').map(k => ({ k, w: kw }));
          if (ri === 2) { items.unshift({ k: 'ENTER', w: kw * 1.6 }); items.push({ k: '<', w: kw * 1.6 }); }
          const tot = items.reduce((a, b) => a + b.w + gap, -gap); let x = (w - tot) / 2;
          items.forEach(it => { this.keys.push({ k: it.k, x, y: top + ri * (kh + gap), w: it.w, h: kh }); x += it.w + gap; });
        });
        this.kbTop = top; this.t = Math.max(24, Math.min((w - 40) / 5 - 6, (top - 78) / 6 - 6, 54)); this.gx = (w - this.t * 5 - 24) / 2; this.gy = 62;
      },
      layout() { this.geom(); },
      reset() {
        this.geom(); this.word = pick(GWORDS); this.rows = []; this.cur = ''; this.ks = {}; this.rev = 0; this.revRow = -1; this.pend = null; this.floats = [];
        if (!this.keep) this.score = 0; this.keep = false; this.state = 'ready';
      },
      enter() { this.reset(); },
      press(k) {
        if (this.state !== 'run' || this.revRow >= 0) return;
        if (k === '<') { this.cur = this.cur.slice(0, -1); return; }
        if (k === 'ENTER') {
          if (this.cur.length < 5) { this.rowShake = 0.4; this.floats.push({ t: 'Too short', x: this.w / 2, y: 46, age: 0, c: 'bad' }); sfx(160, 0.1, 0.05); return; }
          const res = [0, 0, 0, 0, 0], left = {}, ans = this.word;
          for (let i = 0; i < 5; i++) { if (this.cur[i] === ans[i]) res[i] = 2; else left[ans[i]] = (left[ans[i]] || 0) + 1; }
          for (let i = 0; i < 5; i++) if (res[i] === 0 && left[this.cur[i]]) { res[i] = 1; left[this.cur[i]]--; }
          this.rows.push({ w: this.cur, res }); this.revRow = this.rows.length - 1; this.rev = 0; this.cur = ''; return;
        }
        if (this.cur.length < 5) { this.cur += k; sfx(420, 0.04, 0.03); }
      },
      key(e) {
        if (this.state !== 'run') return false;
        if (e.type !== 'keydown') return false;
        if (e.key === 'Enter') { this.press('ENTER'); return true; }
        if (e.key === 'Backspace') { this.press('<'); return true; }
        if (/^[a-zA-Z]$/.test(e.key)) { this.press(e.key.toUpperCase()); return true; }
        return false;
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; const p = ptrPos(cv, e);
          for (const k of this.keys) if (p[0] >= k.x && p[0] <= k.x + k.w && p[1] >= k.y && p[1] <= k.y + k.h) { this.press(k.k); this.kp = { k: k.k, t: 0.12 }; return; }
        });
      },
      tick(dt) {
        this.decay(dt); this.rowShake = Math.max(0, this.rowShake - dt); if (this.kp) { this.kp.t -= dt; if (this.kp.t <= 0) this.kp = null; }
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.revRow >= 0) {
          const prev = this.rev; this.rev += dt;
          for (let i = 0; i < 5; i++) { const at = i * 0.18 + 0.18; if (prev < at && this.rev >= at) sfx(300 + this.rows[this.revRow].res[i] * 150, 0.06, 0.04); }
          if (this.rev > 5 * 0.18 + 0.4) {
            const r = this.rows[this.revRow]; r.w.split('').forEach((ch, i) => { this.ks[ch] = Math.max(this.ks[ch] || 0, r.res[i] + 1); });
            this.revRow = -1;
            if (r.w === this.word) { this.score += (7 - this.rows.length) * 10; this.best = Math.max(this.best, this.score); this.keep = true; this.msg = 'Got it in ' + this.rows.length + '!'; this.state = 'dead'; this.dead = 0; sfx(700, 0.3, 0.07); buzz(30); }
            else if (this.rows.length >= 6) { this.msg = 'It was ' + this.word; this.shake = 0.5; this.finish(); this.msg = 'It was ' + this.word; }
          }
        }
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, t = this.t, gx = this.gx, gy = this.gy;
        drawBg(c, w, this.h);
        txt(c, 'GREGLE', w / 2, 26, 26, sk.fg, 'center'); txt(c, 'SCORE ' + this.score, 14, 46, 11, sk.dim, 'left', MONO);
        const colFor = v => v === 2 ? '#2f9e44' : v === 1 ? '#d9a406' : sk.dim;
        for (let r = 0; r < 6; r++) {
          const row = this.rows[r], isCur = r === this.rows.length && this.state === 'run', sh = isCur && this.rowShake > 0 ? Math.sin(this.rowShake * 60) * 6 : 0;
          for (let i = 0; i < 5; i++) {
            const x = gx + i * (t + 6) + sh, y = gy + r * (t + 6); let ch = '', fill = null, sy = 1;
            if (row) {
              ch = row.w[i];
              if (r === this.revRow) { const p = clamp((this.rev - i * 0.18) / 0.36, 0, 1); sy = Math.abs(Math.cos(p * Math.PI)); fill = p > 0.5 ? colFor(row.res[i]) : null; }
              else fill = colFor(row.res[i]);
            } else if (isCur && i < this.cur.length) ch = this.cur[i];
            c.save(); c.translate(x + t / 2, y + t / 2); c.scale(1, Math.max(0.02, sy));
            if (fill) { box(c, -t / 2, -t / 2, t, t, { fill, r: Math.min(sk.r, 8), hard: Math.min(sk.hard, 3), soft: 0 }); txt(c, ch, 0, 1, t * 0.58, onC(fill), 'center'); }
            else { box(c, -t / 2, -t / 2, t, t, { fill: sk.panel, r: Math.min(sk.r, 8), hard: 0, soft: 0, lw: ch ? Math.max(2, sk.lw) : Math.max(1, sk.lw * 0.6), line: ch ? sk.line : sk.dim }); if (ch) txt(c, ch, 0, 1, t * 0.58, sk.pfg, 'center'); }
            c.restore();
          }
        }
        this.keys.forEach(k => {
          const st = this.ks[k.k], fill = st ? colFor(st - 1) : sk.panel, press = this.kp && this.kp.k === k.k;
          box(c, k.x, k.y + (press ? 2 : 0), k.w, k.h, { fill, r: Math.min(sk.r, 8), hard: press ? 0 : Math.min(sk.hard, 2), soft: 0, lw: sk.lw ? Math.max(1, sk.lw * 0.6) : 0 });
          txt(c, k.k === '<' ? 'DEL' : k.k, k.x + k.w / 2, k.y + k.h / 2 + (press ? 2 : 0), k.k.length > 1 || k.k === '<' ? 11 : 17, st ? onC(fill) : sk.pfg, 'center', k.k.length > 1 || k.k === '<' ? MONO : null);
        });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

