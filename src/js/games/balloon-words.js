  /* ===== Balloon Words: guess the word before every balloon pops (a friendly hangman) ===== */
  function makeHang(sk) {
    const KEY = 'balloonwords', KB = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], BAL = ['#ff5d8f', '#ffb703', '#4cc9f0', '#80ed99', '#b388eb', '#ff8c42', '#f72585'];
    const W = {
      ANIMAL: 'PENGUIN GIRAFFE OCTOPUS HAMSTER DOLPHIN KANGAROO FLAMINGO TORTOISE PEACOCK RACCOON SQUIRREL LOBSTER PANTHER CHEETAH BUFFALO JELLYFISH HEDGEHOG PELICAN WALRUS ZEBRA',
      FOOD: 'PANCAKE BURRITO PRETZEL AVOCADO NOODLES DUMPLING CROISSANT LASAGNA BROWNIE PINEAPPLE POPCORN MEATBALL CUPCAKE OMELETTE WAFFLE BLUEBERRY NACHOS RAMEN',
      PLACE: 'LIBRARY AIRPORT MUSEUM VOLCANO LIGHTHOUSE CANYON STADIUM GLACIER ISLAND BAKERY HARBOR DESERT JUNGLE CASTLE AQUARIUM WATERFALL',
      THING: 'UMBRELLA TELESCOPE BACKPACK HEADPHONES SKATEBOARD LANTERN TRAMPOLINE KEYBOARD SUITCASE HAMMOCK COMPASS BLANKET SCISSORS CANDLE BICYCLE KITE',
      JOB: 'ASTRONAUT CARPENTER DETECTIVE MAGICIAN PLUMBER FIREFIGHTER LIBRARIAN DENTIST PILOT FARMER ARCHITECT BARISTA',
    };
    const LIST = []; Object.keys(W).forEach(k => W[k].split(' ').forEach(x => LIST.push([k, x])));
    return Object.assign({
      sk, title: 'Balloon Words', how: 'Guess the word one letter at a time. Every wrong letter pops a balloon. Pop all seven and the basket comes down.', fsAspect: 0.7,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      cat: '', word: '', got: {}, bad: [], bl: 7, keys: [], pops: [], solved: 0, fall: 0, t: 0, used: [],
      geom() { const w = this.w, h = this.h, kh = Math.min(46, h * 0.07), kw = Math.min(34, (w - 24) / 10 - 4), gap = 4; this.keys = []; const top = h - (kh + gap) * 3 - 6; KB.forEach((row, ri) => { const tot = row.length * (kw + gap) - gap; let x = (w - tot) / 2; row.split('').forEach(k => { this.keys.push({ k, x, y: top + ri * (kh + gap), w: kw, h: kh }); x += kw + gap; }); }); this.ktop = top; },
      layout() { this.geom(); },
      reset() { this.geom(); this.score = 0; this.floats = []; this.used = []; this.newWord(); this.state = 'ready'; },
      newWord() { let p; do p = pick(LIST); while (this.used.includes(p[1]) && this.used.length < LIST.length - 1); this.used.push(p[1]); this.cat = p[0]; this.word = p[1]; this.got = {}; this.bad = []; this.bl = 7; this.pops = []; this.solved = 0; this.fall = 0; },
      enter() { if (this.state !== 'run') this.reset(); },
      guess(k) {
        if (this.state !== 'run' || this.solved || this.fall || this.got[k] || this.bad.includes(k)) return;
        if (this.word.includes(k)) { this.got[k] = 1; sfx(620, 0.06, 0.04, 'sine'); if (this.word.split('').every(ch => this.got[ch])) { this.solved = 0.01; this.score += this.bl; this.floats.push({ t: '+' + this.bl, x: this.w / 2, y: this.h * 0.2, age: 0, c: 'good' }); JING('win'); } }
        else { this.bad.push(k); this.bl--; const b = this.bpos(this.bl); for (let i = 0; i < 12; i++) this.pops.push({ x: b.x, y: b.y, vx: rand(-200, 200), vy: rand(-200, 100), t: 0, life: 0.5, c: BAL[this.bl % 7], s: rand(3, 6) }); sfx(900, 0.04, 0.06, 'square'); this.shake = 0.3; buzz(20); if (this.bl <= 0) { this.fall = 0.01; } }
      },
      bpos(i) { const cx = this.w / 2, by = this.h * 0.16, sw = Math.sin(this.t * 1.2) * 4; const P = [[-46, 6], [-24, -18], [0, -26], [24, -18], [46, 6], [-14, 14], [14, 14]][i]; return { x: cx + P[0] * this.s + sw, y: by + P[1] * this.s }; },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e); if (this.solved > 0.8) { this.newWord(); return; } const k = this.keys.find(k => QG.hit(k, p)); if (k) this.guess(k.k); }); },
      key(e) { if (e.type !== 'keydown') return false; const m = /^Key([A-Z])$/.exec(e.code); if (m) { if (this.state === 'run') this.guess(m[1]); return true; } if (e.code === 'Space' || e.code === 'Enter') { if (!this.kick() && this.solved > 0.8) this.newWord(); return true; } return false; },
      tick(dt) { this.decay(dt); this.t += dt; QG.stepParts(this.pops, dt, 400); if (this.solved) this.solved += dt; if (this.fall) { this.fall += dt; if (this.fall > 1.6 && this.state === 'run') { QG.over(this, KEY); this.msg = 'It was ' + this.word + '.'; } } if (this.state === 'dead') this.dead += dt; },
      draw() {
        const c = this.ctx, w = this.w, h = this.h; this.s = Math.min(1.2, w / 330); const s = this.s;
        c.fillStyle = 'rgba(255,255,255,.85)'; [[0.15, 0.1, 1], [0.8, 0.22, 0.8], [0.3, 0.42, 0.7]].forEach(([x, y, k]) => { const X = ((x * w + this.t * 8 * k) % (w + 120)) - 60; c.beginPath(); c.arc(X, y * h, 18 * k, 0, TAU); c.arc(X + 20 * k, y * h - 8 * k, 22 * k, 0, TAU); c.arc(X + 42 * k, y * h, 16 * k, 0, TAU); c.fill(); });
        const fy = this.fall ? Math.min(this.fall * this.fall * 500, this.ktop - 150 - this.h * 0.3) : 0, rise = this.solved ? -this.solved * this.solved * 200 : 0;
        const bx = this.w / 2 + Math.sin(this.t * 1.2) * 4, byk = this.h * 0.3 + fy + rise;
        if (this.fall) { c.fillStyle = '#f2c14e'; c.beginPath(); c.ellipse(w / 2, this.ktop - 110, 70 * s, 22 * s, 0, Math.PI, TAU); c.fill(); }
        c.save(); c.translate(0, rise);
        for (let i = 0; i < this.bl; i++) { const b = this.bpos(i); c.strokeStyle = 'rgba(80,60,40,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(b.x, b.y + 22 * s); c.lineTo(bx + (i - 3) * 3, byk - rise - 26 * s); c.stroke(); c.fillStyle = BAL[i]; c.beginPath(); c.ellipse(b.x, b.y, 17 * s, 21 * s, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(b.x - 6 * s, b.y - 8 * s, 4 * s, 7 * s, -0.4, 0, TAU); c.fill(); c.fillStyle = BAL[i]; c.beginPath(); c.moveTo(b.x - 3, b.y + 21 * s); c.lineTo(b.x + 3, b.y + 21 * s); c.lineTo(b.x, b.y + 17 * s); c.fill(); }
        c.restore();
        c.save(); c.translate(bx, byk); c.fillStyle = '#c98b4b'; c.beginPath(); c.moveTo(-26 * s, -26 * s); c.lineTo(26 * s, -26 * s); c.lineTo(20 * s, 0); c.lineTo(-20 * s, 0); c.fill(); c.strokeStyle = '#8a5a2b'; c.lineWidth = 1.5; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(-26 * s + k * 1.5 * s, -26 * s + k * 6.5 * s); c.lineTo(26 * s - k * 1.5 * s, -26 * s + k * 6.5 * s); c.stroke(); }
        c.fillStyle = '#6b4a3a'; c.beginPath(); c.arc(0, -34 * s, 12 * s, 0, TAU); c.fill(); c.beginPath(); c.arc(-9 * s, -44 * s, 5 * s, 0, TAU); c.arc(9 * s, -44 * s, 5 * s, 0, TAU); c.fill(); c.fillStyle = '#e8c9a8'; c.beginPath(); c.ellipse(0, -30 * s, 6 * s, 4.5 * s, 0, 0, TAU); c.fill(); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(-4.5 * s, -37 * s, 1.6 * s, 0, TAU); c.arc(4.5 * s, -37 * s, 1.6 * s, 0, TAU); c.arc(0, -32 * s, 1.8 * s, 0, TAU); c.fill(); c.restore();
        this.pops.forEach(p => { c.globalAlpha = Math.max(0, 1 - p.t / p.life); c.fillStyle = p.c; c.fillRect(p.x, p.y, p.s, p.s); }); c.globalAlpha = 1;
        QG.T(c, this.cat, w / 2, this.ktop - 108, QG.F(12, '"Nunito",sans-serif', 800), '#4a6fa5');
        const L = this.word.length, bw = Math.min(30, (w - 30) / L - 5); this.word.split('').forEach((ch, i) => { const x = w / 2 + (i - (L - 1) / 2) * (bw + 5), y = this.ktop - 66; c.fillStyle = '#3d405b'; c.fillRect(x - bw / 2, y + 16, bw, 3); const show = this.got[ch] || this.fall; if (show) QG.T(c, ch, x, y, QG.F(Math.min(26, bw * 0.95), '"Lilita One",sans-serif'), this.got[ch] ? '#3d405b' : '#e63946'); });
        this.keys.forEach(k => { const used = this.got[k.k] ? 1 : this.bad.includes(k.k) ? 2 : 0; QG.rr(c, k.x, k.y, k.w, k.h, 8); c.fillStyle = used === 1 ? '#80ed99' : used === 2 ? 'rgba(61,64,91,.18)' : '#ffffff'; c.fill(); QG.T(c, k.k, k.x + k.w / 2, k.y + k.h / 2 + 1, QG.F(16, '"Lilita One",sans-serif'), used === 2 ? 'rgba(61,64,91,.35)' : '#3d405b'); });
        QG.T(c, 'SCORE ' + this.score, 14, 22, QG.F(13, '"Lilita One",sans-serif'), '#3d405b', 'left'); txt(c, 'BEST ' + this.best, w - 14, 22, 11, '#4a6fa5', 'right', MONO);
        drawFloats(c, this);
        if (this.solved > 0.6) QG.T(c, 'tap for the next word', w / 2, this.ktop - 130, QG.F(13, '"Nunito",sans-serif', 700), '#3d405b');
        endVeil(this);
      }
    }, MIX);
  }
  skin('balloons', { bg: ['#a8dadc', '#f1faee'], pat: 'none', fg: '#3d405b', dim: '#4a6fa5', panel: '#ffffff', pfg: '#3d405b', line: '#3d405b', lw: 0, r: 20, soft: 16, shc: 'rgba(61,64,91,.2)', pal: ['#ff5d8f', '#ffb703', '#4cc9f0', '#80ed99'], good: '#2a9d8f', bad: '#e63946', font: '"Lilita One",sans-serif', fw: 400, fs: 1, mono: '"Nunito",sans-serif', mw: 700, ms: 0.95, veil: 'rgba(241,250,238,.7)', vfg: '#3d405b', slide: '#cdeaea', sbgc: '#cdeaea', sfg: '#3d405b', sdim: '#4a6fa5', stag: '#ff5d8f', tsize: 28, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeHang(SKINS.balloons), 'Balloon Words', SKINS.balloons, 'A little bear in a basket held up by seven balloons. Guess the word letter by letter, every miss pops one. Keep him in the air.', '#wordgame #guesstheword #cute', 10.4e9, 2.6e9, 1.5e9, 'hang'));

