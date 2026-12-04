  /* ===== Mixed Signals: tap the INK colour, not the word (a Stroop test) ===== */
  function makeStroop(sk) {
    const KEY = 'mixedsignals', N = ['RED', 'BLUE', 'GREEN', 'YELLOW'], C = ['#ff4b4b', '#3d8bff', '#2fcf6b', '#ffd23a'];
    return Object.assign({
      sk, title: 'Mixed Signals', how: 'Tap the colour the word is PAINTED in, not what it says. Watch out when the rule flips to WORD.', fsAspect: 0.7,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      word: 0, ink: 1, rule: 'INK', time: 20, pop: 0, btns: [], streak: 0, flip: 0,
      geom() { const w = this.w, h = this.h, bw = Math.min(150, (w - 46) / 2), bh = Math.min(74, h * 0.11); this.btns = [0, 1, 2, 3].map(i => ({ x: w / 2 - bw - 7 + (i % 2) * (bw + 14), y: h - 30 - bh * 2 - 14 + Math.floor(i / 2) * (bh + 14), w: bw, h: bh })); },
      layout() { this.geom(); },
      reset() { this.geom(); this.score = 0; this.time = 20; this.streak = 0; this.floats = []; this.next(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      next() { const ow = this.word; this.word = (Math.random() * 4) | 0; this.ink = Math.random() < 0.8 ? (this.word + 1 + ((Math.random() * 3) | 0)) % 4 : this.word; const old = this.rule; this.rule = this.score >= 8 && Math.random() < 0.3 ? 'WORD' : 'INK'; if (old !== this.rule) this.flip = 1; this.pop = 1; this.order = this.score >= 15 ? shuf([0, 1, 2, 3]) : [0, 1, 2, 3]; },
      answer(k) {
        if (this.state !== 'run') return; const want = this.rule === 'INK' ? this.ink : this.word;
        if (k === want) { this.score++; this.streak++; this.time = Math.min(20, this.time + 0.7); sfx(500 + Math.min(this.streak, 12) * 40, 0.05, 0.04, 'sine'); this.next(); }
        else { this.streak = 0; this.time -= 3; this.shake = 0.5; this.flash = 0.3; sfx(140, 0.2, 0.05, 'sawtooth'); buzz(40); this.floats.push({ t: '-3s', x: this.w / 2, y: this.h * 0.42, age: 0, c: 'bad' }); }
      },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e); this.btns.forEach((b, i) => { if (QG.hit(b, p)) this.answer(this.order[i]); }); }); },
      key(e) { if (e.type !== 'keydown') return false; const m = { KeyR: 0, KeyB: 1, KeyG: 2, KeyY: 3, Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 }; if (e.code in m) { if (!this.kick()) { const k = m[e.code]; this.answer(e.code.startsWith('Digit') ? this.order[k] : k); } return true; } if (e.code === 'Space') { this.kick(); return true; } return false; },
      tick(dt) { this.decay(dt); this.pop = Math.max(0, this.pop - dt * 6); this.flip = Math.max(0, this.flip - dt * 1.5); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.time -= dt; if (this.time <= 0) { this.time = 0; QG.over(this, KEY); this.msg = 'Time.'; } },
      draw() {
        const c = this.ctx, w = this.w, h = this.h;
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 8, 0);
        const bw = w - 40; QG.rr(c, 20, 20, bw, 12, 6); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); QG.rr(c, 20, 20, bw * this.time / 20, 12, 6); c.fillStyle = this.time < 5 ? '#ff4b4b' : '#f4f1ea'; c.fill();
        QG.T(c, String(this.score), w / 2, 70, QG.F(34, '"Archivo",sans-serif', 900), '#f4f1ea');
        const rw = this.rule === 'WORD'; QG.rr(c, w / 2 - 90, h * 0.2 - 18, 180, 36, 18); c.fillStyle = rw ? '#f4f1ea' : 'rgba(255,255,255,.1)'; c.fill();
        QG.T(c, rw ? 'tap the WORD' : 'tap the INK', w / 2, h * 0.2, QG.F(15, '"Archivo",sans-serif', 800), rw ? '#141414' : '#f4f1ea');
        if (this.flip > 0) { c.globalAlpha = this.flip * 0.5; QG.rr(c, w / 2 - 90 - this.flip * 10, h * 0.2 - 18 - this.flip * 10, 180 + this.flip * 20, 36 + this.flip * 20, 26); c.strokeStyle = '#f4f1ea'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; }
        const sc = 1 + this.pop * 0.15; c.save(); c.translate(w / 2, h * 0.38); c.scale(sc, sc); QG.T(c, N[this.word], 0, 0, QG.F(Math.min(78, w * 0.2), '"Archivo",sans-serif', 900), C[this.ink]); c.restore();
        this.btns.forEach((b, i) => { const k = this.order[i]; QG.rr(c, b.x, b.y, b.w, b.h, 16); c.fillStyle = C[k]; c.fill(); QG.T(c, N[k].toLowerCase(), b.x + b.w / 2, b.y + b.h / 2, QG.F(18, '"Archivo",sans-serif', 800), k === 3 ? '#141414' : '#ffffff'); });
        drawFloats(c, this); c.restore();
        txt(c, 'BEST ' + this.best, w - 14, 70, 11, 'rgba(244,241,234,.55)', 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('mixed', { bg: ['#1c1c1c', '#111111'], pat: 'none', fg: '#f4f1ea', dim: '#9a968c', panel: '#242424', pfg: '#f4f1ea', dark: true, line: '#f4f1ea', lw: 0, r: 16, pal: ['#ff4b4b', '#3d8bff', '#2fcf6b', '#ffd23a'], good: '#2fcf6b', bad: '#ff4b4b', font: '"Archivo",sans-serif', fw: 900, fs: 1, mono: '"Archivo",sans-serif', mw: 600, ms: 0.95, veil: 'rgba(17,17,17,.78)', vfg: '#f4f1ea', slide: '#111111', sbgc: '#111111', sfg: '#f4f1ea', sdim: '#9a968c', stag: '#ffd23a', tsize: 28, tfw: 900, tls: '-.02em', frame: '' });
  NEW_SLIDES.push(mk(makeStroop(SKINS.mixed), 'Mixed Signals', SKINS.mixed, 'The word says BLUE but it\'s painted red. Tap the paint, not the word. Your brain will fight you on this. Later the rule flips and the buttons shuffle.', '#braintest #stroop #focus', 11.2e9, 3.4e9, 2.7e9, 'stroop'));

