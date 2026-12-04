  /* ===== the original eight games, each restyled with its own skin ===== */
  wire.hold = true; wire.sk = SKINS.comic;
  wire.bind = function (cv) {
    cv.addEventListener('pointerdown', e => this.down(e));
    cv.addEventListener('pointermove', e => this.move(e));
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => this.up(e)));
  };
  wire.draw = function () {
    const c = this.ctx, w = this.w, h = this.h, sk = SK;
    drawBg(c, w, h);
    c.save();
    if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 9, rand(-1, 1) * this.shake * 9);
    if (this.pts.length) {
      c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath();
      this.pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y));
      c.strokeStyle = sk.line; c.lineWidth = 11; c.stroke();
      c.strokeStyle = sk.pal[0]; c.lineWidth = 5; c.stroke();
      const pad = (p, label, fill) => { dot(c, p.x, p.y, 15, fill, { lw: 3.5 }); txt(c, label, p.x + 24, p.y, 12, sk.fg, 'left', MONO); };
      pad(this.start, 'START', sk.pal[2]); pad(this.end, 'END', sk.pal[1]);
    }
    if (this.ring) {
      c.strokeStyle = this.state === 'zapped' ? sk.bad : sk.fg; c.lineWidth = 4;
      c.beginPath(); c.arc(this.ring.x, this.ring.y, this.tol() + 5, 0, TAU); c.stroke();
      if (this.state === 'zapped') burst(c, this.ring.x, this.ring.y, 46, sk.pal[3], 'ZAP!');
    }
    c.restore();
    if (this.flash > 0) { c.globalAlpha = Math.min(1, this.flash * 0.4); c.fillStyle = sk.bad; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H); c.globalAlpha = 1; }
    txt(c, 'LEVEL ' + this.level, 14, 22, 13, sk.fg, 'left', MONO);
    txt(c, this.zaps + ' ZAPS', 14, 40, 13, sk.dim, 'left', MONO);
    txt(c, this.elapsed.toFixed(1) + 's', w - 14, 30, 30, sk.fg, 'right');
    const m = this.msgT > 0 ? this.msg : (this.wins === 0 && this.state === 'idle' ? 'Hold START. Ride the wire to END.' : '');
    if (m) txt(c, m, w / 2, h - 28, 13, sk.fg, 'center', MONO);
  };

  orbit.sk = SKINS.vapor;
  orbit.bind = function (cv) { cv.addEventListener('pointerup', () => this.tap()); };
  orbit.draw = function () {
    const c = this.ctx, w = this.w, h = this.h, cx = this.cx, cy = this.cy, sk = SK;
    drawBg(c, w, h);
    c.save();
    if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 9, rand(-1, 1) * this.shake * 9);
    c.strokeStyle = sk.fg; c.globalAlpha = 0.5; c.lineWidth = 2; c.setLineDash([3, 7]);
    [this.rI, this.rO].forEach(r => { c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); });
    c.setLineDash([]); c.globalAlpha = 1; c.lineCap = 'round';
    this.obs.forEach(o => {
      const rad = o.lane ? this.rO : this.rI;
      c.beginPath(); c.arc(cx, cy, rad, o.a - o.len / 2, o.a + o.len / 2); c.strokeStyle = sk.fg; c.lineWidth = 27; c.stroke();
      c.beginPath(); c.arc(cx, cy, rad, o.a - o.len / 2, o.a + o.len / 2); c.strokeStyle = '#ffffff'; c.lineWidth = 20; c.stroke();
    });
    this.trail.forEach((p, i) => {
      const k = i / this.trail.length; c.globalAlpha = k * 0.55;
      dot(c, cx + p.r * Math.cos(p.th), cy + p.r * Math.sin(p.th), 9 * k, sk.pal[0], { lw: 0 }); c.globalAlpha = 1;
    });
    const r = this.rI + (this.rO - this.rI) * this.rr;
    dot(c, cx + r * Math.cos(this.th), cy + r * Math.sin(this.th), 10, sk.pal[1], { lw: 2.5 });
    txt(c, String(this.score), cx, cy + 4, 64, sk.fg, 'center');
    c.restore();
    if (this.flash > 0) { c.globalAlpha = Math.min(1, this.flash * 0.5); c.fillStyle = '#fff'; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H); c.globalAlpha = 1; }
    txt(c, 'GREGBIT', 14, 22, 13, sk.fg, 'left', MONO);
    txt(c, 'BEST ' + this.best, w - 14, 22, 13, sk.fg, 'right', MONO);
    if (this.state === 'ready') {
      txt(c, 'TAP TO SWITCH LANES', cx, cy + this.rO + 52, 13, sk.fg, 'center', MONO);
      txt(c, 'Dodge the white blocks.', cx, cy - this.rO - 48, 16, sk.fg, 'center');
    } else if (this.state === 'dead') {
      txt(c, 'Disrupted.', cx, cy - this.rO - 48, 24, sk.fg, 'center');
      txt(c, this.score + ' passed. Tap to retry.', cx, cy + this.rO + 52, 13, sk.fg, 'center', MONO);
    }
  };

  raise.sk = SKINS.fintech;
  raise.bind = function (cv) { cv.addEventListener('pointerdown', e => { e.preventDefault(); this.tap(); }); };
  raise.draw = function () {
    const c = this.ctx, w = this.w, h = this.h, sk = SK;
    drawBg(c, w, h);
    const name = ROUNDS[Math.min(this.lvl, ROUNDS.length - 1)], pw = tw(c, name, 12, true) + 28;
    box(c, 14, 14, pw, 26, { r: 13, fill: sk.pal[0], lw: 0, soft: 0 });
    txt(c, name, 28, 27, 12, '#ffffff', 'left', MONO);
    txt(c, this.streak ? 'Streak x' + this.streak : 'No streak', w - 14, 27, 12, sk.dim, 'right', MONO);
    txt(c, 'Valuation', 16, 62, 12, sk.dim, 'left', MONO);
    const [num, unit] = money(this.val);
    let fs = 58; const mw = tw(c, num, fs); if (mw > w - 32) fs = Math.floor(fs * (w - 32) / mw);
    txt(c, num, 16, 98, fs, sk.fg, 'left');
    txt(c, unit, 16, 98 + fs * 0.55 + 12, 18, sk.pal[1], 'left');
    const top = 98 + fs * 0.55 + 36, bot = h - 160;
    if (bot - top > 90) {
      box(c, 14, top, w - 28, bot - top, {});
      const t0 = top + 16, b0 = bot - 16, hs = this.hist, lo = Math.min(...hs) - 0.4, hi = Math.max(...hs) + 0.4;
      const X = i => 30 + (w - 60) * (hs.length < 2 ? 0.5 : i / (hs.length - 1));
      const Y = v => b0 - (b0 - t0) * (v - lo) / (hi - lo);
      c.strokeStyle = 'rgba(10,37,64,.08)'; c.lineWidth = 1;
      for (let i = 0; i < 4; i++) { const y = t0 + (b0 - t0) * i / 3; c.beginPath(); c.moveTo(24, y); c.lineTo(w - 24, y); c.stroke(); }
      if (hs.length > 1) {
        c.beginPath(); hs.forEach((v, i) => i ? c.lineTo(X(i), Y(v)) : c.moveTo(X(i), Y(v)));
        c.lineTo(X(hs.length - 1), b0); c.lineTo(X(0), b0); c.closePath(); c.globalAlpha = 0.13; c.fillStyle = sk.pal[0]; c.fill(); c.globalAlpha = 1;
        c.beginPath(); hs.forEach((v, i) => i ? c.lineTo(X(i), Y(v)) : c.moveTo(X(i), Y(v)));
        c.strokeStyle = sk.pal[0]; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
      }
      const li = hs.length - 1; dot(c, X(li), Y(hs[li]), 5.5, sk.pal[0], { lw: 0 });
    }
    const cy0 = h - 148; box(c, 14, cy0, w - 28, 128, {});
    const mx = 30, mwid = w - 60, my = cy0 + 52, mh = 30;
    if (this.msgT > 0) txt(c, this.msg, w / 2, cy0 + 26, 13, sk.fg, 'center', MONO);
    rr(c, mx, my, mwid, mh, 15); c.fillStyle = '#e8ecf3'; c.fill();
    rr(c, mx + (this.zc - this.zw / 2) * mwid, my, this.zw * mwid, mh, 12); c.fillStyle = sk.pal[1]; c.fill();
    rr(c, mx + this.m * mwid - 3, my - 8, 6, mh + 16, 3); c.fillStyle = sk.fg; c.fill();
    txt(c, 'Tap anywhere to lock the term sheet', w / 2, cy0 + 106, 11, sk.dim, 'center', MONO);
    this.floaters.forEach(f => { c.globalAlpha = 1 - f.age / 1.1; txt(c, f.t, w / 2, my - 40 - f.age * 70, 26, f.good ? sk.pal[1] : sk.bad, 'center'); c.globalAlpha = 1; });
    if (this.flash > 0) { c.globalAlpha = Math.min(1, this.flash * 0.18); c.fillStyle = this.flashGood ? sk.pal[1] : sk.bad; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H); c.globalAlpha = 1; }
  };

  swipe.sk = SKINS.candy;
  swipe.bind = function (cv) {
    cv.addEventListener('pointerdown', e => this.down(e));
    cv.addEventListener('pointermove', e => this.move(e));
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => this.up(e)));
  };
  swipe.draw = function () {
    const c = this.ctx, w = this.w, h = this.h, sk = SK, cx = w / 2, cy = h * 0.46, cw = w * 0.8, ch = h * 0.4;
    drawBg(c, w, h);
    c.save();
    if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 8, 0);
    txt(c, 'Investor patience', 16, 22, 12, sk.dim, 'left', MONO);
    txt(c, 'Funded ' + this.score, w - 16, 22, 12, sk.fg, 'right', MONO);
    rr(c, 14, 34, w - 28, 12, 6); c.fillStyle = '#ffffff'; c.fill();
    if (this.patience > 0) { rr(c, 14, 34, Math.max(12, (w - 28) * this.patience), 12, 6); c.fillStyle = this.patience > 0.5 ? sk.pal[1] : this.patience > 0.25 ? sk.pal[2] : sk.bad; c.fill(); }
    txt(c, 'Fund what sounds like the future.', cx, 70, 15, sk.fg, 'center');
    txt(c, 'Pass on anything that works.', cx, 91, 15, sk.dim, 'center');
    c.globalAlpha = 0.55; box(c, cx - cw * 0.46, cy - ch / 2 + 18, cw * 0.92, ch, { fill: '#ffffff', soft: 0 }); c.globalAlpha = 1;
    const drawCard = (card, x, y, rot, alpha) => {
      c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = alpha;
      box(c, -cw / 2, -ch / 2, cw, ch, { fill: '#ffffff' });
      const band = sk.pal[(card[0].length) % 3 === 0 ? 3 : (card[0].length) % 3 === 1 ? 1 : 2];
      c.save(); rr(c, -cw / 2, -ch / 2, cw, ch * 0.34, [26, 26, 0, 0]); c.fillStyle = band; c.globalAlpha = alpha * 0.55; c.fill(); c.restore();
      txt(c, 'pitch', -cw / 2 + 20, -ch / 2 + 22, 12, sk.fg, 'left', MONO);
      const lines = wrap(c, card[0], cw - 40, 24);
      lines.forEach((l, i) => txt(c, l, 0, ch * 0.14 + (i - (lines.length - 1) / 2) * 29, 24, sk.pfg, 'center'));
      c.restore(); c.globalAlpha = 1;
    };
    if (this.card) drawCard(this.card, cx + this.dx, cy + Math.abs(this.dx) * 0.08, this.dx / w * 0.5, 1);
    const stamp = (label, x, y, colr, rot, a) => {
      c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a; rr(c, -62, -22, 124, 44, 12); c.lineWidth = 4; c.strokeStyle = colr; c.stroke();
      txt(c, label, 0, 1, 24, colr, 'center'); c.restore(); c.globalAlpha = 1;
    };
    if (this.dx > 24) stamp('fund it', cx - cw * 0.22, cy - ch * 0.5, sk.good, -0.25, Math.min(1, (this.dx - 24) / 60));
    if (this.dx < -24) stamp('pass', cx + cw * 0.22, cy - ch * 0.5, sk.bad, 0.25, Math.min(1, (-this.dx - 24) / 60));
    if (this.fly) {
      const p = Math.min(1, this.fly.t / 0.25), e = 1 - (1 - p) * (1 - p);
      drawCard(this.fly.card, cx + this.fly.dx + this.fly.d * w * 0.9 * e, cy + 80 * e, this.fly.d * 0.5 * e + this.fly.dx / w * 0.5, 1 - p);
    }
    c.restore();
    const by = h - 44;
    c.save(); c.shadowColor = sk.shc; c.shadowBlur = 12; c.shadowOffsetY = 4;
    c.beginPath(); c.arc(w * 0.27, by, 26, 0, TAU); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.arc(w * 0.73, by, 26, 0, TAU); c.fillStyle = sk.pal[0]; c.fill(); c.restore();
    c.strokeStyle = sk.bad; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(w * 0.27 - 9, by - 9); c.lineTo(w * 0.27 + 9, by + 9); c.moveTo(w * 0.27 + 9, by - 9); c.lineTo(w * 0.27 - 9, by + 9); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); const hx = w * 0.73, hy = by + 2;
    c.moveTo(hx, hy + 10); c.bezierCurveTo(hx - 20, hy - 6, hx - 8, hy - 18, hx, hy - 8); c.bezierCurveTo(hx + 8, hy - 18, hx + 20, hy - 6, hx, hy + 10); c.fill();
    txt(c, 'swipe or tap a side', cx, h - 10, 11, sk.dim, 'center', MONO);
    if (this.flash > 0) { c.globalAlpha = Math.min(1, this.flash * 0.2); c.fillStyle = this.flashGood ? sk.pal[1] : sk.bad; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H); c.globalAlpha = 1; }
    if (this.state === 'ready') veil(c, w, h, 'Swipe Ideas', 'Tap to start.');
    if (this.state === 'dead') veil(c, w, h, 'Investors left.', this.score + ' funded. Tap to retry.');
  };

  servers.sk = SKINS.terminal;
  servers.bind = function (cv) { cv.addEventListener('pointerup', e => { const r = cv.getBoundingClientRect(); this.hit(e.clientX - r.left, e.clientY - r.top); }); };
  servers.draw = function () {
    const c = this.ctx, w = this.w, h = this.h, sk = SK, now = performance.now();
    drawBg(c, w, h);
    c.save();
    if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 9, rand(-1, 1) * this.shake * 9);
    txt(c, '> cooled: ' + this.score + (Math.floor(now / 500) % 2 ? '_' : ''), 14, 24, 13, sk.fg, 'left', MONO);
    for (let i = 0; i < 3; i++) { const x = w - 24 - i * 16; c.fillStyle = i < this.lives ? sk.good : 'rgba(77,255,136,.18)'; c.fillRect(x, 17, 10, 14); }
    this.racks.forEach((k, i) => {
      const r = this.rect(i), x = r.x, y = r.y, cw = this.cw, ch = this.ch, hot = k.crash > 0 || k.heat > 0.65;
      box(c, x, y, cw, ch, { fill: k.crash > 0 ? '#2a0a0a' : sk.panel, line: hot ? sk.bad : sk.line, lw: 1.5 });
      if (k.crash <= 0 && k.heat > 0) { c.globalAlpha = 0.4; c.fillStyle = k.heat < 0.5 ? sk.good : k.heat < 0.8 ? sk.pal[1] : sk.bad; c.fillRect(x + 2, y + 2 + (ch - 4) * (1 - k.heat), cw - 4, (ch - 4) * k.heat); c.globalAlpha = 1; }
      [0, 1, 2].forEach(j => { c.fillStyle = k.crash > 0 ? 'rgba(255,77,77,.3)' : (k.rate > 0 && Math.floor(now / 160 + j + i) % 2 ? sk.bad : sk.good); c.fillRect(x + 9 + j * 11, y + 9, 7, 7); });
      txt(c, 'srv-' + String(i + 1).padStart(2, '0'), x + cw / 2, y + ch - 13, 11, sk.dim, 'center', MONO);
      if (k.crash > 0) { txt(c, 'X', x + cw / 2, y + ch / 2 - 4, 34, sk.bad, 'center'); txt(c, 'reboot ' + Math.ceil(k.crash), x + cw / 2, y + ch / 2 + 22, 11, sk.bad, 'center', MONO); }
      else if (k.heat > 0.6) { txt(c, Math.floor(now / 140) % 2 ? '!!!' : '! !', x + cw / 2, y + ch * 0.48, 26, sk.pal[1], 'center'); txt(c, 'overheat', x + cw / 2, y + ch * 0.48 + 22, 11, sk.pal[1], 'center', MONO); }
    });
    c.restore();
    if (this.flash > 0) { c.globalAlpha = Math.min(1, this.flash * 0.3); c.fillStyle = sk.bad; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H); c.globalAlpha = 1; }
    if (this.state === 'ready') veil(c, w, h, 'SERVER FIRE', 'Tap the hot servers. Tap to start.');
    if (this.state === 'dead') veil(c, w, h, 'OUTAGE', this.score + ' cooled. Tap to retry.');
  };

  stack.sk = SKINS.brut;
  stack.bind = function (cv) { cv.addEventListener('pointerup', () => this.tap()); };
  stack.draw = function () {
    const c = this.ctx, w = this.w, h = this.h, BH = this.BH, cam = this.cam, sk = SK;
    drawBg(c, w, h);
    c.save();
    if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 8, rand(-1, 1) * this.shake * 8);
    const drawBlock = (b, i, y, alpha) => {
      const fill = sk.pal[i % 4]; c.globalAlpha = alpha == null ? 1 : alpha;
      box(c, b.x, y, b.w, BH - 3, { fill, r: 3, hard: 4 });
      if (b.w > 70) txt(c, i === 0 ? 'CEO' : 'INTERN #' + i, b.x + b.w / 2, y + (BH - 3) / 2, 11, onC(fill), 'center', MONO);
      c.globalAlpha = 1;
    };
    this.blocks.forEach((b, i) => drawBlock(b, i, this.worldY(i) + cam));
    if (this.state !== 'dead' && this.cur) drawBlock(this.cur, this.blocks.length, this.worldY(this.blocks.length) + cam);
    this.cuts.forEach(k => drawBlock({ x: k.x, w: k.w }, k.idx, k.y + cam, Math.max(0, 1 - k.vy / 900)));
    c.restore();
    txt(c, 'STACKED', w / 2, 18, 12, sk.dim, 'center', MONO);
    txt(c, String(this.score), w / 2, 56, 56, sk.fg, 'center');
    txt(c, 'BEST ' + this.best, w - 14, 18, 12, sk.dim, 'right', MONO);
    if (this.state === 'ready') veil(c, w, h, 'STACK THE INTERNS', 'Tap to drop each one.');
    if (this.state === 'dead') veil(c, w, h, 'HR was notified.', this.score + ' stacked. Tap to retry.');
  };

  popup.sk = SKINS.win95;
  popup.bind = function (cv) { cv.addEventListener('pointerup', e => { const r = cv.getBoundingClientRect(); this.hit(e.clientX - r.left, e.clientY - r.top); }); };
  popup.draw = function () {
    const c = this.ctx, w = this.w, h = this.h, sk = SK;
    drawBg(c, w, h);
    box(c, 4, 4, w - 8, h - 8, {});
    c.fillStyle = sk.pal[0]; c.fillRect(7, 7, w - 14, 18);
    txt(c, 'greg-news.biz - Netscape', 12, 16, 11, '#ffffff', 'left');
    box(c, 9, 28, w - 18, h - 64, { fill: '#ffffff', sunken: true });
    c.fillStyle = '#d4d4d4'; for (let y = 84; y < h - 50; y += 22) c.fillRect(18, y, (w - 36) * (0.45 + 0.45 * (((y * 7) % 5) / 5)), 8);
    txt(c, 'Closing ads... ' + this.score + ' closed', 16, 44, 11, '#000000', 'left', MONO);
    const bx = 16, by = 54, bwid = w - 32; box(c, bx, by, bwid, 14, { sunken: true, fill: '#ffffff' });
    const n = Math.floor((bwid - 6) / 9 * clamp(this.time / 25, 0, 1)); c.fillStyle = sk.pal[0]; for (let i = 0; i < n; i++) c.fillRect(bx + 3 + i * 9, by + 3, 7, 8);
    c.save();
    if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 8, rand(-1, 1) * this.shake * 8);
    this.pops.forEach((p, pi) => {
      const top = pi === this.pops.length - 1;
      box(c, p.x, p.y, p.w, p.h, {});
      c.fillStyle = p.col; c.fillRect(p.x + 3, p.y + 3, p.w - 6, 18); txt(c, 'Ad.exe', p.x + 9, p.y + 12, 11, '#ffffff', 'left');
      txt(c, p.a, p.x + p.w / 2, p.y + p.h * 0.38, 22, '#000000', 'center');
      txt(c, p.b, p.x + p.w / 2, p.y + p.h * 0.38 + 26, 12, '#404040', 'center', MONO);
      box(c, p.cta.x, p.cta.y, p.cta.w, p.cta.h, {}); txt(c, 'CLAIM NOW', p.cta.x + p.cta.w / 2, p.cta.y + p.cta.h / 2, 13, '#000000', 'center');
      if (top) {
        p.decoys.forEach(d => { box(c, d.x - 12, d.y - 11, 24, 22, {}); txt(c, 'X', d.x, d.y, 14, '#000000', 'center'); });
        box(c, p.real.x - 7, p.real.y - 6, 14, 12, {}); txt(c, 'x', p.real.x, p.real.y, 9, '#707070', 'center');
      }
    });
    c.restore();
    box(c, 0, h - 28, w, 28, {}); box(c, 5, h - 25, 58, 22, {}); txt(c, 'Start', 34, h - 14, 12, '#000000', 'center');
    if (this.msgT > 0) txt(c, this.msg, w / 2 + 36, h - 14, 12, '#000000', 'center');
    if (this.flash > 0) { c.globalAlpha = Math.min(1, this.flash * 0.25); c.fillStyle = this.flashGood ? sk.good : sk.bad; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H); c.globalAlpha = 1; }
    if (this.state === 'ready') veil(c, w, h, 'Find the real X', 'The big ones lie. Tap to start.');
    if (this.state === 'dead') veil(c, w, h, 'Session expired.', this.score + ' closed. Tap to retry.');
  };

  dash.sk = SKINS.klein;
  dash.bind = function (cv) { cv.addEventListener('pointerup', () => this.tap()); };
  dash.draw = function () {
    const c = this.ctx, w = this.w, h = this.h, g = this.groundY, sk = SK;
    drawBg(c, w, h);
    c.save();
    if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 8, rand(-1, 1) * this.shake * 8);
    for (let i = 0; i < 6; i++) {
      const bw = 80 + (i * 37) % 40, bh = 60 + (i * 53) % 70, span = w + 130, x = (((i * 110 - this.offs * 0.25) % span) + span) % span - 110;
      c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(x, g - bh, bw, bh);
      c.fillStyle = 'rgba(255,255,255,.1)'; for (let wy = g - bh + 10; wy < g - 12; wy += 16) c.fillRect(x + 10, wy, bw - 20, 6);
    }
    c.fillStyle = '#ffffff'; c.fillRect(0, g, w + 60, h - g + 150); c.fillStyle = sk.pal[0]; c.fillRect(0, g, w + 60, 6);
    c.fillStyle = sk.bg[0]; for (let x = -(this.offs % 48); x < w; x += 48) c.fillRect(x, g + 32, 24, 4);
    this.obs.forEach(o => {
      const top = g - o.h;
      if (o.kind === 'tag') {
        c.fillStyle = '#ffffff'; c.fillRect(o.x, top, o.w, o.h); c.fillStyle = sk.pal[0]; c.fillRect(o.x, top, o.w, 10);
        txt(c, 'HELLO', o.x + o.w / 2, top + 5, 8, '#ffffff', 'center', MONO); txt(c, 'GREG', o.x + o.w / 2, top + 20, 10, sk.sfg, 'center', MONO);
      } else if (o.kind === 'bag') {
        c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.arc(o.x + o.w / 2, top + 5, 9, Math.PI, 0); c.stroke();
        c.fillStyle = sk.pal[1]; c.fillRect(o.x, top + 6, o.w, o.h - 6); txt(c, 'TOTE', o.x + o.w / 2, top + o.h / 2 + 4, 10, '#111111', 'center', MONO);
      } else {
        c.fillStyle = '#ffffff'; c.fillRect(o.x + o.w / 2 - 2, top, 4, o.h);
        c.fillStyle = sk.pal[0]; c.fillRect(o.x, top, o.w, 26); txt(c, 'KEYNOTE', o.x + o.w / 2, top + 13, 8, '#ffffff', 'center', MONO);
      }
    });
    const fy = g - this.y, px = this.px, air = this.y > 0.5, sw = Math.sin(this.runT) * 7;
    c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(px - 4, fy - 12); c.lineTo(px - 4 + (air ? -6 : sw), fy); c.moveTo(px + 4, fy - 12); c.lineTo(px + 4 + (air ? 6 : -sw), fy); c.stroke();
    c.fillStyle = sk.pal[0]; rr(c, px - 13, fy - 41, 26, 31, 8); c.fill();
    c.fillStyle = '#d65a00'; c.beginPath(); c.arc(px, fy - 44, 13, Math.PI, 0); c.fill();
    c.fillStyle = '#f1c9a5'; c.beginPath(); c.arc(px, fy - 47, 9, 0, TAU); c.fill();
    c.fillStyle = '#111111'; c.fillRect(px + 2, fy - 49, 2, 3); c.fillRect(px + 6, fy - 49, 2, 3);
    c.restore();
    txt(c, Math.floor(this.dist) + ' m', w - 14, 24, 28, sk.fg, 'right');
    txt(c, 'BEST ' + this.best + ' m', 14, 20, 12, sk.dim, 'left', MONO);
    if (this.state === 'ready') veil(c, w, h, 'GREG DASH', 'Tap to jump. Avoid eye contact.');
    if (this.state === 'dead') veil(c, w, h, 'EYE CONTACT MADE', Math.floor(this.dist) + ' m. Tap to retry.');
  };

