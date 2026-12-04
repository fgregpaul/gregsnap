  /* ===== stage 5g: friendbook (feed moderator), fizz street (open-world hustle) ===== */

  function makeFriendbook(sk) {
    const NAMES = ['Karen M.', 'Dave P.', 'Aunt Linda', 'Jessica T.', 'Mike R.', 'Brenda W.', 'Tyler S.', 'Uncle Rob', 'Sandra K.', 'Chad B.', 'Pat O.', 'Maria G.', 'Jordan L.', 'Gary H.', 'Nina F.', 'Coach Dan'];
    const POSTS = {
      like: ['Just got back from the beach! Best weekend ever', 'Made lasagna from scratch tonight, it came out so good', 'My dog learned how to open the fridge', 'Finally finished painting the garage. Pics below', 'Sunset from the balcony tonight', 'Our team won 3-2 today, so proud of these kids', 'Took the kids to the lake for the first time', 'New haircut! What do you think?', 'Check out this tomato from my garden, huge', 'Baked banana bread. Recipe in the comments', 'Nice morning walk by the river', 'The cat found a box. Updates soon'],
      love: ['WE ARE GETTING MARRIED!! She said yes', 'I GRADUATED!!! Four years done', 'Welcome to the world, baby Noah. 7 lbs 2 oz', 'Got the job!! Starting Monday', 'We bought our first house today', 'Retired after 35 years. Thank you everyone', 'Our little girl took her first steps', 'I just finished my first marathon!!'],
      skip: ['good morning everyone', 'what is for lunch', 'bored', 'anyone know a good plumber?', 'is it just me or is it hot today', 'first', 'test test is this thing on', 'wow', 'Monday again', 'who else is awake at 3am', 'my wifi is down again', 'does anyone still use this site'],
      scam: ['CONGRATULATIONS you won a FREE PHONE!! click the link now', 'Make $5000 a week working from your couch!! DM me', 'Share this post to 10 friends or you will have bad luck forever', 'I lost my account. Please send me $50 gift cards to recover', 'Is this you in this video?? click here', 'Free Netflix for life, just enter your password', 'Selling my designer bag for $20, message me on WhatsApp', 'Your account will be deleted. Verify now at fakelogin.biz'],
      sad: ['Our dog passed away this morning. Thank you for 14 wonderful years', 'My grandfather passed last night. We are heartbroken', 'Did not get into the program. Feeling really down', 'Lost my job today. Not sure what is next', 'Rough day. Please be kind to each other']
    };
    const RIGHT = { like: 0, love: 1, skip: 2, scam: 3, sad: 2 }, LAB = ['LIKE', 'LOVE', 'SKIP', 'REPORT'];
    return Object.assign({
      sk, hold: true, title: 'Friendbook', how: 'Moderate your feed fast. LIKE nice posts, LOVE big life news, SKIP boring or sad ones, REPORT scams. 3 mistakes ends it.',
      state: 'ready', score: 0, best: 0, lives: 3, dead: 0, shake: 0, flash: 0, floats: [], post: null, left: 5, max: 5, combo: 0, friends: 120, notif: 0, slide: 0, served: 0, t: 0, fb: null,
      geom() { this.by = Math.min(this.h - 110, 430); this.bw = (this.w - 28) / 4 - 6; },
      layout() { this.geom(); },
      next() { const r = Math.random(), kinds = r < 0.36 ? 'like' : r < 0.52 ? 'love' : r < 0.7 ? 'skip' : r < 0.9 ? 'scam' : 'sad'; this.post = { kind: kinds, text: pick(POSTS[kinds]), who: pick(NAMES), age: Math.floor(rand(1, 58)), likes: Math.floor(rand(0, 40)), hue: Math.floor(rand(0, 360)) }; this.max = Math.max(1.6, 5 - this.served * 0.07); this.left = this.max; this.slide = 0.25; },
      reset() { this.geom(); this.score = 0; this.lives = 3; this.combo = 0; this.friends = 120; this.served = 0; this.floats = []; this.fb = null; this.next(); this.state = 'ready'; },
      enter() { this.reset(); },
      choose(k) {
        if (this.state !== 'run' || !this.post) return; const ok = RIGHT[this.post.kind] === k;
        if (ok) { this.combo++; const pts = 10 + Math.min(20, this.combo * 2) + Math.round(this.left * 2); this.score += pts; this.best = Math.max(this.best, this.score); this.friends += this.post.kind === 'love' ? 12 : 3; this.floats.push({ t: '+' + pts, x: this.w / 2, y: 200, age: 0, c: 'good' }); sfx(520 + Math.min(300, this.combo * 20), 0.12, 0.04, 'sine'); }
        else { this.combo = 0; const why = this.post.kind === 'scam' ? (k === 3 ? '' : 'It was a scam') : k === 3 ? 'That was a real post' : this.post.kind === 'sad' ? 'Not the time to like that' : this.post.kind === 'love' ? 'Big news deserves LOVE' : 'Wrong reaction'; this.fb = why; this.hurt(why, this.w / 2, 200); sfx(220, 0.25, 0.04, 'sine'); }
        this.served++; if (this.state === 'run') this.next();
      },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.geom(); const p = ptrPos(cv, e); if (p[1] > this.by && p[1] < this.by + 56) { const k = Math.floor((p[0] - 14) / ((this.w - 28) / 4)); if (k >= 0 && k < 4) this.choose(k); } }); },
      key(e) { if (e.type !== 'keydown') return false; const m = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, KeyA: 0, KeyS: 1, KeyD: 2, KeyF: 3 }[e.code]; if (m == null) return false; this.choose(m); return true; },
      tick(dt) { this.decay(dt); this.slide = Math.max(0, this.slide - dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt; this.left -= dt; if (this.left <= 0) { this.combo = 0; this.hurt('Too slow', this.w / 2, 200); sfx(200, 0.2, 0.04, 'sine'); this.served++; if (this.state === 'run') this.next(); } },
      draw() {
        const c = this.ctx, w = this.w, sk = SK; drawBg(c, w, this.h); this.geom();
        c.fillStyle = '#1877f2'; c.fillRect(0, 56, w, 44); txt(c, 'friendbook', 16, 86, 22, '#ffffff', 'left'); txt(c, this.friends + ' friends', w - 14, 84, 11, '#dbe7ff', 'right', MONO);
        txt(c, this.score + '', 16, 124, 22, sk.fg, 'left'); txt(c, this.combo > 1 ? 'x' + this.combo + ' streak' : '', w / 2, 122, 12, sk.pal[1], 'center', MONO); for (let i = 0; i < 3; i++) txt(c, '♥', w - 14 - i * 20, 124, 16, i < this.lives ? '#e0245e' : 'rgba(0,0,0,.2)', 'right');
        const P = this.post, off = this.slide * 80, cy = 140 + off; c.globalAlpha = 1 - this.slide * 2;
        if (P) { box(c, 14, cy, w - 28, 190, { fill: '#ffffff', r: 10, hard: 0, soft: 6, lw: 1, line: '#d8dadf' }); dot(c, 40, cy + 30, 18, 'hsl(' + P.hue + ',60%,55%)', { lw: 0 }); txt(c, P.who[0], 40, cy + 36, 18, '#ffffff', 'center'); txt(c, P.who, 66, cy + 26, 14, '#050505', 'left'); txt(c, P.age + 'm ago', 66, cy + 44, 10, '#65676b', 'left', MONO);
          const words = P.text.split(' '); let line = '', y = cy + 76; const lines = []; words.forEach(wd => { if ((line + ' ' + wd).length > 30) { lines.push(line); line = wd; } else line += (line ? ' ' : '') + wd; }); lines.push(line); lines.slice(0, 5).forEach((l, i) => txt(c, l, 26, y + i * 22, 15, '#1c1e21', 'left'));
          txt(c, P.likes + ' reactions', 26, cy + 176, 11, '#65676b', 'left', MONO); }
        c.globalAlpha = 1; box(c, 14, 340 + 16, w - 28, 10, { fill: 'rgba(0,0,0,.15)', r: 5, hard: 0, soft: 0, lw: 0 }); box(c, 14, 356, Math.max(4, (w - 28) * Math.max(0, this.left) / this.max), 10, { fill: this.left / this.max < 0.3 ? '#e0245e' : '#1877f2', r: 5, hard: 0, soft: 0, lw: 0 });
        if (this.fb) txt(c, this.fb, w / 2, 392, 12, sk.bad, 'center', MONO);
        const cols = ['#1877f2', '#f33e58', '#7a8294', '#e08a1e'], ico = ['LIKE', 'LOVE', 'SKIP', 'REPORT']; for (let k = 0; k < 4; k++) { const x = 14 + k * ((w - 28) / 4) + 3; box(c, x, this.by, this.bw, 56, { fill: cols[k], r: 12, hard: 0, soft: 0, lw: 0 }); txt(c, ico[k], x + this.bw / 2, this.by + 34, 11, '#ffffff', 'center', MONO); }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  skin('feedblue', { bg: ['#e9ebee', '#dfe3ea'], pat: 'none', patc: 'rgba(0,0,0,.03)', fg: '#1c1e21', dim: '#65676b', panel: '#ffffff', pfg: '#1c1e21', line: '#ced0d4', lw: 1, r: 10, pal: ['#1877f2', '#f2a900', '#42b72a', '#e0245e'], good: '#42b72a', bad: '#e0245e', font: '"Segoe UI","Helvetica","Arial",sans-serif', fw: 700, fs: 1, mono: '"Segoe UI","Helvetica","Arial",sans-serif', mw: 700, ms: 0.85, veil: 'rgba(233,235,238,.92)', vfg: '#1c1e21', slide: '#1877f2', sbgc: '#1877f2', sfg: '#ffffff', sdim: '#dbe7ff', stag: '#ffe28a', tsize: 26, tfw: 700, tls: '-.01em', frame: 'border-radius:16px;box-shadow:0 0 0 2px #1877f2' });
  skin('block', { bg: ['#6fa86a', '#5a9856'], pat: 'none', patc: 'rgba(0,0,0,.05)', fg: '#ffffff', dim: '#d9f0d6', panel: '#3b4560', pfg: '#ffffff', dark: true, line: '#1a2a1a', lw: 2, r: 6, pal: ['#ff6b4a', '#ffd23f', '#6fe3a0', '#6fd0ff'], good: '#6fe3a0', bad: '#ff6b4a', font: '"Fredoka","Arial Rounded MT Bold",sans-serif', fw: 700, fs: 1, mono: '"Nunito","Courier New",monospace', mw: 800, ms: 0.9, veil: 'rgba(30,60,30,.82)', vfg: '#ffffff', slide: '#2f5a2c', sbgc: '#2f5a2c', sfg: '#ffffff', sdim: '#cfe8cc', stag: '#ffd23f', tsize: 27, tfw: 700, tls: '0', frame: 'border-radius:20px;box-shadow:0 0 0 3px #1a2a1a,6px 6px 0 3px #3e7a3a' });

  NEW_SLIDES.push(
    mk(makeFriendbook(SKINS.feedblue), 'Friendbook', SKINS.feedblue, 'Run your feed. Like the nice posts, love the big news, skip the boring ones and report the scams.', '#feed #social #reflex', 13.5e9, 5.2e9, 2.2e9, 'feedgame')
  );

