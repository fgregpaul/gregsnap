  /* ----- Four Ways: sort 16 words into 4 hidden groups of 4 (inspired by daily word-group puzzles) ----- */
  function makeGroups(sk) {
    const KEY = 'fourways';
    /* each puzzle: 4 groups, easiest first. Words in each group are unique across the puzzle. */
    const PZ = [
      [['Shades of blue', 'NAVY', 'TEAL', 'SKY', 'ROYAL'], ['Card games', 'SNAP', 'POKER', 'RUMMY', 'BRIDGE'], ['___ball', 'FOOT', 'BASKET', 'SNOW', 'EYE'], ['Hidden animals', 'BEARD', 'CATCH', 'PIGMENT', 'RATIO']],
      [['Pizza toppings', 'PEPPERONI', 'ONION', 'OLIVE', 'HAM'], ['Planets', 'MARS', 'VENUS', 'EARTH', 'SATURN'], ['In a toolbox', 'HAMMER', 'WRENCH', 'PLIERS', 'LEVEL'], ['___ star', 'ROCK', 'SHOOTING', 'MOVIE', 'NORTH']],
      [['Kitchen tools', 'WHISK', 'LADLE', 'GRATER', 'SPATULA'], ['Chess pieces', 'KING', 'QUEEN', 'BISHOP', 'ROOK'], ['Fish', 'SALMON', 'COD', 'TUNA', 'BASS'], ['___fly', 'BUTTER', 'DRAGON', 'FIRE', 'HORSE']],
      [['Weather', 'HAIL', 'SNOW', 'FOG', 'SLEET'], ['Dog breeds', 'BOXER', 'POODLE', 'BEAGLE', 'PUG'], ['Shoes', 'BOOT', 'SANDAL', 'LOAFER', 'SNEAKER'], ['___coat', 'RAIN', 'TRENCH', 'PEA', 'OVER']],
      [['Social media actions', 'LIKE', 'SHARE', 'FOLLOW', 'POST'], ['Shades of green', 'OLIVE', 'MINT', 'JADE', 'SAGE'], ['Citrus', 'LEMON', 'LIME', 'ORANGE', 'KUMQUAT'], ['Things with rings', 'SATURN', 'TREE', 'PHONE', 'CIRCUS']],
      [['Breakfast', 'TOAST', 'CEREAL', 'WAFFLE', 'BAGEL'], ['Things you crack', 'EGG', 'JOKE', 'CODE', 'KNUCKLES'], ['Board games', 'RISK', 'CLUE', 'SORRY', 'LIFE'], ['___cake', 'PAN', 'CUP', 'CHEESE', 'SPONGE']],
      [['Insects', 'ANT', 'BEETLE', 'WASP', 'MOTH'], ['Car parts', 'HOOD', 'TRUNK', 'BUMPER', 'MIRROR'], ['Sports', 'GOLF', 'RUGBY', 'CRICKET', 'SQUASH'], ['Shirts', 'TEE', 'TANK', 'POLO', 'HENLEY']],
      [['In the sky', 'CLOUD', 'KITE', 'MOON', 'PLANE'], ['Trees', 'OAK', 'ASH', 'ELM', 'BIRCH'], ['Hand___', 'SHAKE', 'BAG', 'CUFF', 'BOOK'], ['___apple', 'PINE', 'CRAB', 'BIG', 'CANDY']],
      [['Cheese', 'BRIE', 'FETA', 'GOUDA', 'CHEDDAR'], ['Coffee orders', 'LATTE', 'MOCHA', 'ESPRESSO', 'CORTADO'], ['Gym equipment', 'BENCH', 'ROWER', 'KETTLEBELL', 'TREADMILL'], ['In a courtroom', 'JUDGE', 'JURY', 'GAVEL', 'VERDICT']],
      [['Game genres', 'SHOOTER', 'PUZZLE', 'RACING', 'PLATFORMER'], ['Controller parts', 'TRIGGER', 'BUMPER', 'STICK', 'D-PAD'], ['Mountain words', 'PEAK', 'RIDGE', 'SUMMIT', 'CLIFF'], ['___ boss', 'FINAL', 'MINI', 'CRIME', 'BIG']],
      [['Bodies of water', 'LAKE', 'POND', 'LAGOON', 'OCEAN'], ['Dips', 'GUAC', 'HUMMUS', 'QUESO', 'RANCH'], ['Dances', 'TANGO', 'WALTZ', 'POLKA', 'SALSA'], ['Radio alphabet', 'ALPHA', 'BRAVO', 'ECHO', 'GOLF']],
      [['Pasta', 'PENNE', 'ORZO', 'FUSILLI', 'RIGATONI'], ['Star signs', 'LEO', 'ARIES', 'LIBRA', 'VIRGO'], ['Has a shell', 'TURTLE', 'EGG', 'TACO', 'SNAIL'], ['Has scales', 'FISH', 'PIANO', 'MAP', 'DRAGON']],
      [['On a bed', 'PILLOW', 'SHEET', 'DUVET', 'BLANKET'], ['Superpowers', 'FLIGHT', 'SPEED', 'STRENGTH', 'X-RAY'], ['At the airport', 'GATE', 'RUNWAY', 'TERMINAL', 'CUSTOMS'], ['Hidden body parts', 'CHARM', 'SHIPS', 'LEARN', 'CHINA']],
      [['Units of time', 'SECOND', 'MINUTE', 'HOUR', 'DECADE'], ['Medals', 'GOLD', 'SILVER', 'BRONZE', 'PLATINUM'], ['Steak cuts', 'RIBEYE', 'SIRLOIN', 'FLANK', 'T-BONE'], ['Things that buzz', 'BEE', 'PHONE', 'ALARM', 'RAZOR']],
      [['Shapes', 'CIRCLE', 'OVAL', 'HEXAGON', 'TRIANGLE'], ['Morning drinks', 'TEA', 'JUICE', 'SMOOTHIE', 'COCOA'], ['Ice cream flavours', 'VANILLA', 'PISTACHIO', 'STRAWBERRY', 'COFFEE'], ['___ dance', 'SQUARE', 'TAP', 'BREAK', 'LINE']],
      [['In a wallet', 'CASH', 'CARD', 'RECEIPT', 'PHOTO'], ['Breads', 'RYE', 'NAAN', 'PITA', 'SOURDOUGH'], ['Camera words', 'LENS', 'SHUTTER', 'ZOOM', 'TRIPOD'], ['___light', 'FLASH', 'MOON', 'SPOT', 'TRAFFIC']],
      [['Sea animals', 'SHARK', 'WHALE', 'OCTOPUS', 'SQUID'], ['Card suits', 'HEARTS', 'CLUBS', 'SPADES', 'DIAMONDS'], ['Garden tools', 'RAKE', 'HOE', 'SHEARS', 'TROWEL'], ['Golf words', 'TEE', 'PUTT', 'BIRDIE', 'EAGLE']],
      [['In space', 'COMET', 'NEBULA', 'QUASAR', 'PULSAR'], ['Hairstyles', 'BOB', 'BUN', 'MULLET', 'BRAID'], ['Birds', 'ROBIN', 'FINCH', 'WREN', 'CROW'], ['Fast', 'QUICK', 'RAPID', 'SWIFT', 'BRISK']],
      [['Has buttons', 'SHIRT', 'REMOTE', 'ELEVATOR', 'CONTROLLER'], ['Train things', 'TRACK', 'STATION', 'PLATFORM', 'CABOOSE'], ['Things you flip', 'COIN', 'PANCAKE', 'SWITCH', 'PAGE'], ['Snow___', 'MAN', 'BALL', 'FLAKE', 'BOARD']],
      [['Teeth', 'MOLAR', 'CANINE', 'INCISOR', 'WISDOM'], ['Units', 'INCH', 'YARD', 'MILE', 'METER'], ['Has a tail', 'KITE', 'COMET', 'DOG', 'COIN'], ['___print', 'FOOT', 'FINGER', 'BLUE', 'FINE']],
      [['Desserts', 'PIE', 'FLAN', 'CRUMBLE', 'MOUSSE'], ['Greek letters', 'PI', 'BETA', 'OMEGA', 'SIGMA'], ['Phone ___', 'CASE', 'CALL', 'BOOK', 'CHARGER'], ['Sour', 'TART', 'SHARP', 'ACIDIC', 'TANGY']],
      [['Farm animals', 'GOAT', 'SHEEP', 'PIG', 'COW'], ['Shades of white', 'IVORY', 'PEARL', 'CREAM', 'LINEN'], ['Has a horn', 'RHINO', 'CAR', 'BULL', 'UNICORN'], ['___work', 'HOME', 'TEAM', 'NET', 'FIRE']],
      [['Instruments', 'FLUTE', 'CELLO', 'HARP', 'TUBA'], ['In a deck of cards', 'ACE', 'JOKER', 'JACK', 'KING'], ['___box', 'LUNCH', 'JUKE', 'SAND', 'SHOE'], ['Things that roll', 'DICE', 'CREDITS', 'DRUM', 'THUNDER']],
      [['Snakes', 'COBRA', 'VIPER', 'MAMBA', 'ADDER'], ['___ pie', 'APPLE', 'PUMPKIN', 'PECAN', 'MUD'], ['Fruit with a pit', 'PEACH', 'PLUM', 'CHERRY', 'AVOCADO'], ['Coding languages', 'PYTHON', 'JAVA', 'RUBY', 'SWIFT']],
    ];
    const GC = ['#ffd45e', '#93d67e', '#8ec3ff', '#d39bff'];
    const F = (s, wt) => QG.F(s, '"Space Grotesk","Bricolage Grotesque",sans-serif', wt || 700);
    const sv = QG.load(KEY, { n: 0, solved: 0, streak: 0 });
    return Object.assign({
      sk, noVeil: true, title: 'Four Ways', how: 'Find four groups of four.', fsAspect: 0.7,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      n: sv.n | 0, solved: sv.solved | 0, streak: sv.streak | 0, tiles: [], sel: [], found: [], left: 4, tried: [], toast: '', toastT: 0, jig: 0, reveal: 0, won: false, popT: 0, t: 0,
      geom() {
        const w = this.w, h = this.h, pad = 14, gap = 8;
        this.tw = Math.floor((Math.min(w, 520) - pad * 2 - gap * 3) / 4); this.gap = gap;
        this.th = Math.floor(Math.max(44, Math.min(this.tw * 0.78, (h - 280) / 4 - gap)));
        this.gx = Math.round((w - this.tw * 4 - gap * 3) / 2); this.gy = Math.round(Math.max(96, (h - (this.th * 4 + gap * 3) - 150) * 0.45));
        const by = this.gy + this.th * 4 + gap * 3 + 62, bw = Math.min(118, (Math.min(w, 520) - 40) / 3);
        this.bShuf = { x: w / 2 - bw * 1.5 - 8, y: by, w: bw, h: 42 }; this.bClr = { x: w / 2 - bw / 2, y: by, w: bw, h: 42 }; this.bGo = { x: w / 2 + bw / 2 + 8, y: by, w: bw, h: 42 };
        this.bPlay = { x: w / 2 - 100, y: h * 0.62, w: 200, h: 50 };
      },
      layout() { this.geom(); },
      load() {
        const P = PZ[this.n % PZ.length]; this.P = P; this.tiles = shuf(P.flatMap((g, gi) => g.slice(1).map(word => ({ word, g: gi })))); this.sel = []; this.found = []; this.left = 4; this.tried = []; this.toast = ''; this.won = false; this.reveal = 0;
      },
      reset() { this.geom(); this.load(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      save() { QG.save(KEY, { n: this.n, solved: this.solved, streak: this.streak }); },
      cell(k) { const r = this.found.length + Math.floor(k / 4), q = k % 4; return { x: this.gx + q * (this.tw + this.gap), y: this.gy + r * (this.th + this.gap), w: this.tw, h: this.th }; },
      rowBox(r) { return { x: this.gx, y: this.gy + r * (this.th + this.gap), w: this.tw * 4 + this.gap * 3, h: this.th }; },
      say(s) { this.toast = s; this.toastT = 1.6; },
      submit() {
        if (this.sel.length !== 4 || this.state !== 'run') return;
        const ws = this.sel.map(k => this.tiles[k].word).sort(), key = ws.join('|');
        if (this.tried.includes(key)) { this.say('Already guessed!'); return; }
        this.tried.push(key);
        const gs = this.sel.map(k => this.tiles[k].g), cnt = {}; gs.forEach(g => cnt[g] = (cnt[g] || 0) + 1); const top = Math.max(...Object.values(cnt));
        if (top === 4) {
          const g = gs[0], rest = this.tiles.filter((t, k) => !this.sel.includes(k)); this.found.push(g); this.tiles = rest; this.sel = []; this.popT = 0.5;
          sfx(520, 0.08, 0.05, 'sine'); setTimeout(() => sfx(780, 0.1, 0.05, 'sine'), 90); buzz(15);
          if (this.found.length === 4) this.finishP(true);
        } else {
          this.left--; this.jig = 0.45; sfx(170, 0.12, 0.05, 'square'); buzz(40);
          if (top === 3) this.say('One away...');
          if (this.left <= 0) this.finishP(false);
        }
      },
      finishP(won) {
        this.won = won; this.sel = [];
        if (won) { this.solved++; this.streak++; this.score = this.solved; JING('win'); this.say(['Nice!', 'Brilliant!', 'Got it!', 'Perfect!'][Math.min(3, this.left - 1)] || 'Nice!'); }
        else { this.streak = 0; JING('over'); }
        this.best = Math.max(this.best, this.score); this.n++; this.save();
        this.reveal = 0; this.state = 'dead'; this.dead = 0;
      },
      tap(p) {
        if (this.state === 'ready') { if (QG.hit(this.bPlay, p)) { this.state = 'run'; JING('start'); } return; }
        if (this.state === 'dead') { if (this.dead > 0.8 && QG.hit(this.bPlay, p)) { this.load(); this.state = 'run'; JING('start'); } return; }
        for (let k = 0; k < this.tiles.length; k++) if (QG.hit(this.cell(k), p)) { const i = this.sel.indexOf(k); if (i >= 0) this.sel.splice(i, 1); else if (this.sel.length < 4) this.sel.push(k); sfx(i >= 0 ? 380 : 460, 0.025, 0.03, 'triangle'); return; }
        if (QG.hit(this.bShuf, p)) { const keep = this.sel.map(k => this.tiles[k]); this.tiles = shuf(this.tiles); this.sel = keep.map(t => this.tiles.indexOf(t)); sfx(300, 0.05, 0.03, 'triangle'); }
        else if (QG.hit(this.bClr, p)) this.sel = [];
        else if (QG.hit(this.bGo, p)) this.submit();
      },
      bind(cv) { cv.addEventListener('pointerdown', e => this.tap(ptrPos(cv, e))); },
      key(e) {
        if (e.type !== 'keydown') return false;
        if (e.code === 'Enter' || e.code === 'Space') { if (this.state === 'run') this.submit(); else this.tap([this.bPlay.x + 5, this.bPlay.y + 5]); return true; }
        return false;
      },
      tick(dt) {
        this.t += dt; this.decay(dt); this.toastT = Math.max(0, this.toastT - dt); this.jig = Math.max(0, this.jig - dt); this.popT = Math.max(0, this.popT - dt);
        if (this.state === 'dead') { this.dead += dt; this.reveal += dt; }
      },
      fitText(c, s, x, y, maxW, size, col) { let f = size; c.font = F(f); while (f > 8 && c.measureText(s).width > maxW) { f -= 1; c.font = F(f); } QG.T(c, s, x, y, F(f), col); },
      drawRow(c, r, g, a) {
        const b = this.rowBox(r), P = this.P[g]; c.globalAlpha = a; QG.rr(c, b.x, b.y, b.w, b.h, 12); c.fillStyle = GC[g]; c.fill();
        this.fitText(c, P[0].toUpperCase(), b.x + b.w / 2, b.y + b.h * 0.36, b.w - 20, 16, '#1d1d1f');
        c.font = F(13, 500); this.fitText(c, P.slice(1).join(', '), b.x + b.w / 2, b.y + b.h * 0.68, b.w - 20, 13, 'rgba(29,29,31,.8)'); c.globalAlpha = 1;
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h;
        c.fillStyle = '#fbf8f1'; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        c.strokeStyle = 'rgba(30,30,40,.05)'; c.lineWidth = 1; for (let y = (-this.oy % 24); y < h + 40; y += 24) { c.beginPath(); c.moveTo(-this.ox, y); c.lineTo(w + this.ox, y); c.stroke(); }
        if (this.state === 'ready') {
          const s = Math.min(44, this.tw * 0.45), x0 = w / 2 - s * 2 - 6, y0 = h * 0.2;
          for (let k = 0; k < 16; k++) { const q = k % 4, r = Math.floor(k / 4), bob = Math.sin(this.t * 2 + k * 0.7) * 2; QG.rr(c, x0 + q * (s + 4), y0 + r * (s + 4) + bob, s, s, 7); c.fillStyle = GC[r]; c.fill(); }
          QG.T(c, 'Four Ways', w / 2, y0 + s * 4 + 52, F(40), '#1d1d1f');
          QG.T(c, 'Find four groups of four.', w / 2, y0 + s * 4 + 88, F(16, 500), '#55555c');
          QG.T(c, 'Puzzle #' + (this.n % PZ.length + 1) + (this.n >= PZ.length ? ' (round ' + (Math.floor(this.n / PZ.length) + 1) + ')' : ''), w / 2, y0 + s * 4 + 114, F(13, 500), '#8a8a92');
          QG.btn(c, this.bPlay, 'Play', { fill: '#1d1d1f', fg: '#fff', font: F(18), r: 25 });
          if (this.solved) QG.T(c, 'Solved ' + this.solved + '  ·  Streak ' + this.streak, w / 2, this.bPlay.y + 76, F(13, 500), '#8a8a92');
          return;
        }
        QG.T(c, 'Four Ways', w / 2, 34, F(22), '#1d1d1f'); QG.T(c, 'Puzzle #' + ((this.state === 'dead' ? this.n - 1 : this.n) % PZ.length + 1), w / 2, 58, F(12, 500), '#8a8a92');
        // solved rows
        this.found.forEach((g, r) => this.drawRow(c, r, g, r === this.found.length - 1 && this.popT > 0 ? 1 - this.popT : 1));
        if (this.state === 'dead') {
          const miss = [0, 1, 2, 3].filter(g => !this.found.includes(g));
          miss.forEach((g, i) => { const a = Math.max(0, Math.min(1, (this.reveal - i * 0.35) * 3)); if (a > 0) this.drawRow(c, this.found.length + i, g, a); });
          const y = this.rowBox(3).y + this.th + 34;
          QG.T(c, this.won ? (this.left === 4 ? 'Perfect!' : 'Solved!') : 'Next time!', w / 2, y, F(26), '#1d1d1f');
          QG.T(c, 'Solved ' + this.solved + '  ·  Streak ' + this.streak, w / 2, y + 28, F(13, 500), '#55555c');
          this.bPlay = { x: w / 2 - 100, y: Math.min(h - 62, y + 50), w: 200, h: 50 };
          if (this.dead > 0.8) QG.btn(c, this.bPlay, 'Next puzzle', { fill: '#1d1d1f', fg: '#fff', font: F(17), r: 25 });
          return;
        }
        // tiles
        const jx = this.jig > 0 ? Math.sin(this.jig * 60) * 5 * this.jig / 0.45 : 0;
        this.tiles.forEach((t, k) => {
          const b = this.cell(k), on = this.sel.includes(k), dx = on ? jx : 0;
          QG.rr(c, b.x + dx, b.y, b.w, b.h, 10); c.fillStyle = on ? '#5a594e' : '#efeadc'; c.fill();
          this.fitText(c, t.word, b.x + b.w / 2 + dx, b.y + b.h / 2 + 1, b.w - 10, Math.min(16, b.h * 0.34), on ? '#fff' : '#1d1d1f');
        });
        const ly = this.gy + this.th * 4 + this.gap * 3 + 26;
        QG.T(c, 'Mistakes left:', w / 2 - 34, ly, F(13, 500), '#55555c');
        for (let i = 0; i < 4; i++) { c.fillStyle = i < this.left ? '#5a594e' : 'rgba(90,89,78,.18)'; c.beginPath(); c.arc(w / 2 + 30 + i * 18, ly, 6, 0, TAU); c.fill(); }
        const ok = this.sel.length === 4;
        QG.btn(c, this.bShuf, 'Shuffle', { fill: '#fbf8f1', fg: '#1d1d1f', line: '#1d1d1f', lw: 1.5, font: F(14), r: 21 });
        QG.btn(c, this.bClr, 'Deselect', { fill: '#fbf8f1', fg: this.sel.length ? '#1d1d1f' : '#aaa', line: this.sel.length ? '#1d1d1f' : '#ccc', lw: 1.5, font: F(14), r: 21 });
        QG.btn(c, this.bGo, 'Submit', { fill: ok ? '#1d1d1f' : '#fbf8f1', fg: ok ? '#fff' : '#aaa', line: ok ? '#1d1d1f' : '#ccc', lw: 1.5, font: F(14), r: 21 });
        if (this.toastT > 0) { const a = Math.min(1, this.toastT * 3); c.globalAlpha = a; c.font = F(15); const tw = c.measureText(this.toast).width + 32; QG.rr(c, w / 2 - tw / 2, this.gy - 46, tw, 34, 8); c.fillStyle = '#1d1d1f'; c.fill(); QG.T(c, this.toast, w / 2, this.gy - 29, F(15), '#fff'); c.globalAlpha = 1; }
      }
    }, MIX);
  }
  skin('fourways', { bg: ['#fbf8f1', '#f4efe2'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#1d1d1f', dim: '#8a8a92', panel: '#ffffff', pfg: '#1d1d1f', line: '#1d1d1f', lw: 1.5, r: 10, pal: ['#1d1d1f', '#ffd45e', '#93d67e', '#d39bff'], good: '#4e9a3c', bad: '#d0453a', font: '"Space Grotesk",sans-serif', fw: 700, fs: 1, mono: '"Space Grotesk",sans-serif', mw: 500, ms: 1, veil: 'rgba(251,248,241,.85)', vfg: '#1d1d1f', slide: '#f4efe2', sbgc: '#f4efe2', sfg: '#1d1d1f', sdim: '#55555c', stag: '#7a5cc4', tsize: 30, tfw: 700, tls: '-.01em', frame: '' });
  NEW_SLIDES.push(mk(makeGroups(SKINS.fourways), 'Four Ways', SKINS.fourways, '16 words, 4 hidden groups, 4 mistakes. Watch out, some words look like they fit two groups. 24 puzzles and a streak to keep alive.', '#wordgame #puzzle #dailypuzzle', 13.6e9, 4.1e9, 2.5e9, 'groups'));

