  /* ===== Dust Runner: endless desert runner with a pixel lizard (inspired by offline runner games) ===== */
  function makeRunner(sk) {
    const KEY = 'dustrunner', P = 3;
    const LZ = [
      ['....GGGG', '...GGWKG', '...GGGGG', '...GGG..', 'G.GGGGG.', 'GGGGGG..', '.GGGGG..', '..G..G..'],
      ['....GGGG', '...GGWKG', '...GGGGG', '...GGG..', 'G.GGGGG.', 'GGGGGG..', '.GGGGG..', '...GG...'],
    ];
    const LZD = ['..........', '......GGGG', 'GGGGGGGWKG', '.GGGGGGGGG', '..G...G...'];
    const BIRD = [['.K......', 'KKK.....', '.KKKKKKK', '..KKKK..', '...K....'], ['.K......', 'KKK.KK..', '.KKKKKKK', '........', '........']];
    const spr = (c, rows, x, y, s, cols) => { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = r[i]; if (k === '.') continue; c.fillStyle = cols[k]; c.fillRect(x + i * s, y + j * s, s, s); } }); };
    return Object.assign({
      sk, hold: true, title: 'Dust Runner', how: 'Tap to jump (hold for higher). Hold DUCK to duck under vultures.', fsAspect: 1.2,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      y: 0, vy: 0, jh: false, duck: false, ob: [], dist: 0, spd: 0, t: 0, nextOb: 0, dust: [], clouds: [], night: 0, fr: 0, flashT: 0,
      geom() { this.s = Math.max(3, Math.min(5, Math.floor(Math.min(this.w, this.h * 1.1) / 72))); this.gy = Math.round(this.h * 0.68); this.px = Math.min(70, this.w * 0.17); this.duckB = { x: 12, y: this.h - 70, w: 84, h: 54 }; },
      layout() { this.geom(); },
      reset() { this.geom(); this.score = 0; this.floats = []; this.y = 0; this.vy = 0; this.ob = []; this.dist = 0; this.spd = 330; this.t = 0; this.nextOb = 500; this.dust = []; this.clouds = []; for (let i = 0; i < 4; i++) this.clouds.push({ x: rand(0, this.w), y: rand(30, this.gy * 0.5), s: rand(0.6, 1.2) }); this.state = 'ready'; this.duck = false; },
      enter() { if (this.state !== 'run') this.reset(); },
      jump() { if (this.state === 'run' && this.y === 0 && !this.duck) { this.vy = -820 * this.s / 4; sfx(600, 0.05, 0.03, 'square'); } },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { const p = ptrPos(cv, e); if (this.state === 'run' && QG.hit(this.duckB, p)) { this.duck = true; this.duckId = e.pointerId; return; } if (this.kick()) return; this.jh = true; this.jump(); });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => { if (e.pointerId === this.duckId) { this.duck = false; this.duckId = null; } else this.jh = false; }));
      },
      key(e) {
        const d = e.type === 'keydown';
        if (e.code === 'Space' || e.code === 'ArrowUp') { if (d && !e.repeat) { if (!this.kick()) { this.jh = true; this.jump(); } } else if (!d) this.jh = false; return true; }
        if (e.code === 'ArrowDown') { this.duck = d && this.state === 'run'; if (d && this.vy < 0) this.vy = 200; return true; }
        return false;
      },
      tick(dt) {
        this.decay(dt); QG.stepParts(this.dust, dt, 300);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') { this.t += dt; return; }
        const s = this.s; this.t += dt; this.spd = Math.min(330 + this.t * 9, 900); const mv = this.spd * dt * s / 4;
        this.dist += mv; const sc = Math.floor(this.dist / 10); if (Math.floor(sc / 100) > Math.floor(this.score / 100)) { this.flashT = 1; sfx(1000, 0.06, 0.03, 'square'); setTimeout(() => sfx(1300, 0.08, 0.03, 'square'), 80); } this.score = sc;
        this.night = Math.floor(this.score / 700) % 2;
        this.flashT = Math.max(0, this.flashT - dt);
        const g = (this.jh && this.vy < 0 ? 2100 : 3600) * s / 4 * (this.duck ? 2 : 1); this.vy += g * dt; this.y = Math.min(0, this.y + this.vy * dt); if (this.y === 0 && this.vy > 0) { if (this.vy > 300) QG.parts(this.dust, this.px + 4 * s, this.gy, 4, ['#e8c493', '#d9a86a'], 120, 0.4); this.vy = 0; }
        this.fr += dt * this.spd / 40;
        this.clouds.forEach(cl => { cl.x -= mv * 0.15; if (cl.x < -80) { cl.x = this.w + 40; cl.y = rand(30, this.gy * 0.5); } });
        this.nextOb -= mv;
        if (this.nextOb <= 0) {
          const bird = this.score > 300 && Math.random() < 0.3;
          if (bird) { const hy = pick([0, 1, 2]); this.ob.push({ k: 'b', x: this.w + 20, y: this.gy - [12, 26, 44][hy] * s, w: 8 * s, h: 5 * s }); }
          else { const n = pick([1, 1, 1, 2, 2, 3]), big = Math.random() < 0.4; this.ob.push({ k: 'c', x: this.w + 20, n, big, w: n * (big ? 8 : 6) * s, h: (big ? 16 : 11) * s, y: this.gy - (big ? 16 : 11) * s }); }
          this.nextOb = rand(0.75, 1.6) * this.spd * 0.9 * s / 4 + 160 * s / 4;
        }
        this.ob.forEach(o => { o.x -= mv * (o.k === 'b' ? 1.12 : 1); }); this.ob = this.ob.filter(o => o.x > -80);
        const ph = this.duck && this.y === 0 ? 5 * s : 8 * s, pw = this.duck && this.y === 0 ? 10 * s : 7 * s, bx = this.px + s, by = this.gy + this.y - ph;
        for (const o of this.ob) { if (bx + pw - s > o.x + s && bx < o.x + o.w - s && by + ph > o.y + s && by < o.y + o.h - s) { this.shake = 0.6; this.flash = 0.3; sfx(150, 0.3, 0.08, 'square'); buzz(60); QG.over(this, KEY); this.msg = 'Dusted.'; return; } }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, s = this.s, gy = this.gy, N = this.night;
        const sky = c.createLinearGradient(0, 0, 0, gy); if (N) { sky.addColorStop(0, '#120f2e'); sky.addColorStop(1, '#3b2a5c'); } else { sky.addColorStop(0, '#ff9a5a'); sky.addColorStop(1, '#ffd79a'); }
        c.fillStyle = sky; c.fillRect(-this.ox, -this.oy, this.W, gy + this.oy);
        if (N) { c.fillStyle = '#fff6d8'; for (let i = 0; i < 30; i++) c.fillRect((i * 97 + 13) % w, (i * 53) % (gy * 0.6), 2, 2); c.beginPath(); c.arc(w * 0.75, gy * 0.25, 18, 0, TAU); c.fill(); c.fillStyle = '#3b2a5c'; c.beginPath(); c.arc(w * 0.75 + 7, gy * 0.25 - 4, 15, 0, TAU); c.fill(); }
        else { c.fillStyle = '#fff1c2'; c.beginPath(); c.arc(w * 0.72, gy * 0.42, 40, 0, TAU); c.fill(); }
        const off = this.dist * 0.2;
        c.fillStyle = N ? '#2a1e45' : '#c76b52'; c.beginPath(); c.moveTo(-10, gy); for (let x = -10; x <= w + 40; x += 40) { const k = Math.floor((x + off) / 120), hh = 30 + ((k * 37) % 50); c.lineTo(x, gy - hh * (((x + off) % 120) < 80 ? 1 : 0.4)); } c.lineTo(w + 40, gy); c.fill();
        this.clouds.forEach(cl => { c.fillStyle = N ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.7)'; c.fillRect(cl.x, cl.y, 46 * cl.s, 8 * cl.s); c.fillRect(cl.x + 10 * cl.s, cl.y - 7 * cl.s, 22 * cl.s, 8 * cl.s); });
        c.fillStyle = N ? '#4a3a62' : '#e8b97a'; c.fillRect(-this.ox, gy, this.W, h - gy + 300); c.fillStyle = N ? '#5c4a78' : '#d49a5a'; c.fillRect(-this.ox, gy, this.W, s);
        c.fillStyle = N ? '#3c2e54' : '#c98c4e'; for (let i = 0; i < 26; i++) { const x = ((i * 71 - this.dist) % (w + 40) + w + 40) % (w + 40) - 20; c.fillRect(x, gy + 6 + (i * 13) % 40, s * (1 + i % 3), s); }
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 5, 0);
        const ink = N ? '#d6f5c9' : '#2d4a2a';
        this.ob.forEach(o => {
          if (o.k === 'c') { for (let i = 0; i < o.n; i++) { const cw = (o.big ? 8 : 6) * s, x = o.x + i * cw, hh = o.h; c.fillStyle = N ? '#7fc97a' : '#3f7d3a'; c.fillRect(x + cw * 0.33, o.y, cw * 0.34, hh); c.fillRect(x, o.y + hh * 0.3, s, hh * 0.3); c.fillRect(x, o.y + hh * 0.55, cw * 0.4, s); c.fillRect(x + cw - s, o.y + hh * 0.2, s, hh * 0.35); c.fillRect(x + cw * 0.6, o.y + hh * 0.5, cw * 0.4, s); c.fillStyle = '#ff7aa8'; c.fillRect(x + cw * 0.4, o.y - s, s, s); } }
          else spr(c, BIRD[Math.floor(this.t * 6) % 2], o.x, o.y, s, { K: N ? '#e6d6ff' : '#4a2d3a' });
        });
        const ducking = this.duck && this.y === 0, cols = { G: ink, W: N ? '#2a1e45' : '#ffe9c4', K: '#111' };
        if (ducking) spr(c, LZD, this.px, gy - 5 * s, s, cols);
        else spr(c, this.state === 'run' && this.y === 0 ? LZ[Math.floor(this.fr) % 2] : LZ[0], this.px, gy + this.y - 8 * s, s, cols);
        QG.drawParts(c, this.dust); c.restore();
        const sc = String(this.score).padStart(5, '0'); if (!(this.flashT > 0 && Math.floor(this.flashT * 8) % 2)) QG.T(c, sc, w - 14, 24, QG.F(16, '"Press Start 2P",monospace'), N ? '#fff6d8' : '#5a2a1a', 'right');
        QG.T(c, 'HI ' + String(this.best).padStart(5, '0'), w - 14, 46, QG.F(10, '"Press Start 2P",monospace'), N ? '#b9a8e0' : '#8a4a2a', 'right');
        if (this.state === 'run') { const b = this.duckB; QG.rr(c, b.x, b.y, b.w, b.h, 10); c.fillStyle = this.duck ? 'rgba(0,0,0,.35)' : 'rgba(0,0,0,.18)'; c.fill(); QG.T(c, 'DUCK', b.x + b.w / 2, b.y + b.h / 2, QG.F(10, '"Press Start 2P",monospace'), '#fff6d8'); }
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('dust', { bg: ['#ff9a5a', '#ffd79a'], pat: 'none', fg: '#5a2a1a', dim: '#8a4a2a', panel: '#fff3dd', pfg: '#5a2a1a', line: '#5a2a1a', lw: 0, r: 0, sq: true, pal: ['#3f7d3a', '#c76b52', '#ffd79a', '#5a2a1a'], good: '#3f7d3a', bad: '#c0392b', font: '"Press Start 2P",monospace', fw: 400, fs: 0.62, mono: '"Silkscreen","Press Start 2P",monospace', mw: 400, ms: 0.9, veil: 'rgba(90,42,26,.55)', vfg: '#fff3dd', slide: '#ffb47a', sbgc: '#ffb47a', sfg: '#5a2a1a', sdim: '#8a4a2a', stag: '#3f7d3a', tsize: 16, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeRunner(SKINS.dust), 'Dust Runner', SKINS.dust, 'A tiny pixel lizard running across the desert at sunset. Jump the cacti, duck the vultures, survive till night falls. It only gets faster.', '#pixelart #runner #endless', 13.6e9, 1.8e9, 2.0e9, 'runner'));

