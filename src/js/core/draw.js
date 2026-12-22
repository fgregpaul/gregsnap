  /* ---------- text, shapes and backgrounds, all driven by the current skin ---------- */
  function fnt(c, size, mono) {
    c.font = (mono ? SK.mw : SK.fw) + ' ' + Math.max(8, Math.round(size * (mono ? SK.ms : SK.fs) * 10) / 10) + 'px ' + (mono ? SK.mono : SK.font);
  }
  function txt(c, s, x, y, size, col, al, font) {
    const mono = font === MONO; let t = String(s);
    const cs = mono ? SK.case : SK.dcase;
    if (cs === 'lower') t = t.toLowerCase(); else if (cs === 'upper') t = t.toUpperCase();
    fnt(c, size, mono);
    c.fillStyle = col; c.textAlign = al || 'left'; c.textBaseline = 'middle';
    c.fillText(t, x, y);
  }
  function tw(c, s, size, mono) { fnt(c, size, mono); return c.measureText(s).width; }
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  }
  function wrap(c, s, maxW, size, mono) {
    fnt(c, size, mono);
    const words = String(s).split(' '), lines = []; let line = '';
    words.forEach(w => { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    lines.push(line); return lines;
  }
  function box(c, x, y, w, h, o) {
    const sk = SK; o = o || {};
    const r = o.r != null ? o.r : sk.r, lw = o.lw != null ? o.lw : sk.lw;
    const fill = o.fill || sk.panel, line = o.line || sk.line;
    const hard = o.hard != null ? o.hard : sk.hard, soft = o.soft != null ? o.soft : sk.soft;
    if (sk.bevel) {
      c.fillStyle = fill; c.fillRect(x, y, w, h);
      const tl = o.sunken ? '#808080' : '#ffffff', br = o.sunken ? '#ffffff' : '#404040';
      c.fillStyle = tl; c.fillRect(x, y, w, 2); c.fillRect(x, y, 2, h);
      c.fillStyle = br; c.fillRect(x, y + h - 2, w, 2); c.fillRect(x + w - 2, y, 2, h);
      c.fillStyle = o.sunken ? '#404040' : '#dfdfdf'; c.fillRect(x + 2, y + 2, w - 4, 1); c.fillRect(x + 2, y + 2, 1, h - 4);
      c.fillStyle = o.sunken ? '#dfdfdf' : '#808080'; c.fillRect(x + 2, y + h - 3, w - 4, 1); c.fillRect(x + w - 3, y + 2, 1, h - 4);
      return;
    }
    if (hard && !o.noshadow) { rr(c, x + hard, y + hard, w, h, r); c.fillStyle = sk.sh; c.fill(); }
    if (soft && !hard) { c.save(); c.shadowColor = sk.shc; c.shadowBlur = soft; c.shadowOffsetY = soft / 3; rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); c.restore(); }
    rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill();
    if (lw) {
      if (sk.glow) { c.save(); c.shadowColor = line; c.shadowBlur = sk.glow; }
      c.lineWidth = lw; c.strokeStyle = line; c.stroke();
      if (sk.glow) c.restore();
      if (sk.sketch) { c.save(); c.globalAlpha = 0.55; c.lineWidth = lw * 0.6; rr(c, x + 1.6, y - 1.2, w, h + 1.6, r); c.stroke(); c.restore(); }
    }
  }
  function dot(c, x, y, r, fill, o) {
    o = o || {};
    c.beginPath(); if (SK.sq) c.rect(x - r, y - r, 2 * r, 2 * r); else c.arc(x, y, r, 0, TAU);
    c.fillStyle = fill; c.fill();
    const lw = o.lw != null ? o.lw : (SK.lw ? Math.max(1, SK.lw * 0.75) : 0);
    if (lw) { c.lineWidth = lw; c.strokeStyle = o.line || SK.line; c.stroke(); }
  }
  function burst(c, x, y, r, col, label) {
    c.save(); c.translate(x, y); c.rotate(-0.14);
    c.beginPath();
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, rad = i % 2 ? r * 0.62 : r; c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
    c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = SK.line; c.stroke();
    txt(c, label, 0, 0, r * 0.5, onC(col), 'center');
    c.restore();
  }
  function paintBg(x, w, h, sk, ctr) {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, sk.bg[0]); g.addColorStop(1, sk.bg[1]);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const rnd = mulberry(7), p = sk.pat;
    x.fillStyle = sk.patc; x.strokeStyle = sk.patc;
    if (p === 'dots') { x.beginPath(); for (let yy = 12; yy < h; yy += 22) for (let xx = (yy / 22 % 2) ? 22 : 11; xx < w; xx += 22) { x.moveTo(xx + 3, yy); x.arc(xx, yy, 3, 0, TAU); } x.fill(); }
    else if (p === 'halftone') { x.beginPath(); for (let yy = 8; yy < h; yy += 13) for (let xx = (Math.round(yy / 13) % 2) ? 14 : 7; xx < w; xx += 14) { x.moveTo(xx + 1 + 4.2 * (yy / h), yy); x.arc(xx, yy, 1 + 4.2 * (yy / h), 0, TAU); } x.fill(); }
    else if (p === 'grid') { x.lineWidth = 1; for (let xx = 0; xx <= w; xx += 24) { x.beginPath(); x.moveTo(xx + .5, 0); x.lineTo(xx + .5, h); x.stroke(); } for (let yy = 0; yy <= h; yy += 24) { x.beginPath(); x.moveTo(0, yy + .5); x.lineTo(w, yy + .5); x.stroke(); } }
    else if (p === 'stripes') { x.lineWidth = 14; for (let i = -h; i < w + h; i += 38) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + h, 0); x.stroke(); } }
    else if (p === 'ruled') { x.lineWidth = 1.2; for (let yy = 62; yy < h; yy += 28) { x.beginPath(); x.moveTo(0, yy); x.lineTo(w, yy); x.stroke(); } x.strokeStyle = 'rgba(226,54,43,.5)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(36, 0); x.lineTo(36, h); x.stroke(); }
    else if (p === 'speck') { x.beginPath(); for (let i = 0; i < 380; i++) { const a = rnd() * w, b = rnd() * h, r = rnd() * 1.4 + .3; x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); } x.fill(); }
    else if (p === 'pix') { for (let yy = 0; yy < h; yy += 8) for (let xx = ((yy / 8) % 2) * 8; xx < w; xx += 16) x.fillRect(xx, yy, 8, 8); }
    else if (p === 'splat') { for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(rnd() * w, rnd() * h, 10 + rnd() * 30, 0, TAU); x.fill(); } }
    else if (p === 'rays') { const cx = w / 2, cy = h * 0.66, R = Math.hypot(w, h); for (let i = 0; i < 28; i += 2) { const a0 = i / 28 * TAU, a1 = (i + 1) / 28 * TAU; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, a0, a1); x.closePath(); x.fill(); } }
    else if (p === 'deco') {
      x.lineWidth = 1; x.strokeRect(8.5, 8.5, w - 17, h - 17);
      [[0, h], [w, h]].forEach(([cx, cy]) => { for (let r = 40; r < 190; r += 22) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); } });
    }
    else if (p === 'sun') {
      const cx = ctr ? ctr.x : w / 2, cy = ctr ? ctr.y : h / 2, R = ctr ? ctr.R : Math.min(w * 0.36, h * 0.28);
      const sg = x.createLinearGradient(0, cy - R, 0, cy + R); sg.addColorStop(0, '#ffe36b'); sg.addColorStop(1, '#ff5fb0');
      x.fillStyle = sg; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill();
      x.save(); x.beginPath(); x.arc(cx, cy, R + 1, 0, TAU); x.clip();
      const gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, sk.bg[0]); gg.addColorStop(1, sk.bg[1]); x.fillStyle = gg;
      for (let i = 0; i < 6; i++) { const t = i / 6; x.fillRect(cx - R, cy + R * 0.1 + t * R * 0.9, 2 * R, 1.5 + t * 7); }
      x.restore();
      const hz = h * 0.8; x.strokeStyle = 'rgba(122,44,255,.5)'; x.lineWidth = 1.2;
      for (let i = 0; i < 9; i++) { const yy = hz + Math.pow(i / 8, 2) * (h - hz); x.beginPath(); x.moveTo(0, yy); x.lineTo(w, yy); x.stroke(); }
      for (let i = -8; i <= 8; i++) { x.beginPath(); x.moveTo(cx + i * 10, hz); x.lineTo(cx + i * 46, h); x.stroke(); }
    }
  }
  function drawBg() {}
  function post(g) {
    if (!SK.scan) return;
    if (!g._ovc || g._ovc.width !== g.canvas.width) {
      const o = document.createElement('canvas'); o.width = g.canvas.width; o.height = g.canvas.height;
      const x = o.getContext('2d'); x.scale(o.width / g.W, o.height / g.H);
      x.fillStyle = 'rgba(0,0,0,.24)'; for (let y = 0; y < g.H; y += 3) x.fillRect(0, y, g.W, 1);
      const gr = x.createRadialGradient(g.W / 2, g.H / 2, g.H * 0.28, g.W / 2, g.H / 2, g.H * 0.78);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = gr; x.fillRect(0, 0, g.W, g.H);
      g._ovc = o;
    }
    g.ctx.drawImage(g._ovc, 0, 0, g.W, g.H);
  }
  function veil(c, w, h, l1, l2) {
    const sk = SK, bwid = Math.min(w - 40, 300), per = Math.max(14, Math.floor((bwid - 32) / (12 * 0.62)));
    const wrap = s => { const out = []; let cur = ''; String(s || '').split(' ').forEach(t => { if ((cur + ' ' + t).trim().length > per && cur) { out.push(cur); cur = t; } else cur = (cur + ' ' + t).trim(); }); if (cur) out.push(cur); return out; };
    const L = wrap(l2);
    c.fillStyle = sk.veil; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H);
    if (sk.hard || sk.bevel || sk.soft) {
      const bw = bwid, bh = 74 + L.length * 17, bx = (w - bw) / 2, by = h / 2 - bh / 2;
      box(c, bx, by, bw, bh, { fill: sk.panel, soft: sk.soft });
      if (sk.bevel) { c.fillStyle = sk.pal[0]; c.fillRect(bx + 3, by + 3, bw - 6, 18); txt(c, 'GregSnap', bx + 9, by + 12, 11, '#fff', 'left'); }
      txt(c, l1, w / 2, by + (sk.bevel ? 54 : 42), 24, sk.pfg, 'center');
      L.forEach((s, i) => txt(c, s, w / 2, by + (sk.bevel ? 82 : 70) + i * 17, 12, sk.pfg, 'center', MONO));
    } else {
      const bh = 40 + L.length * 17, top = h / 2 - bh / 2;
      txt(c, l1, w / 2, top + 14, 26, sk.vfg, 'center');
      L.forEach((s, i) => txt(c, s, w / 2, top + 46 + i * 17, 12, sk.vfg, 'center', MONO));
    }
  }
  const col = k => (typeof k === 'string' && SK[k] && k.length < 6) ? SK[k] : k;
  function hud(c, g, label, lives, max) {
    txt(c, label + ' ' + g.score, 14, 24, 12, SK.fg, 'left', MONO);
    for (let i = 0; i < (max || 0); i++) dot(c, g.w - 20 - i * 18, 24, 6, i < lives ? SK.good : SK.dim, { lw: SK.lw ? 1.5 : 0 });
  }
  const drawFloats = (c, g) => g.floats.forEach(f => { c.globalAlpha = Math.max(0, 1 - f.age / 0.8); txt(c, f.t, f.x, f.y - f.age * 40, 20, col(f.c), 'center'); c.globalAlpha = 1; });
  const flashFx = (c, g) => { if (g.flash > 0) { c.globalAlpha = Math.min(1, g.flash * 0.3); c.fillStyle = SK.bad; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H); c.globalAlpha = 1; } };
  const endVeil = g => {
    if (g.state === 'ready') veil(g.ctx, g.w, g.h, g.title || 'GAME', g.how);
    if (g.state === 'dead') veil(g.ctx, g.w, g.h, g.msg || 'Disrupted.', g.score + ' points.' + (g.mp ? '' : ' Tap to retry.'));
  };
  const DEADMSG = ['Game over.', 'Oof.', 'So close.', 'Try again.', 'Nice try.', 'Ouch.'];
  const MIX = {
    kick() {
      if (this.state === 'ready') { this.state = 'run'; try { JING('start', this); } catch (_) {} return true; }
      if (this.state === 'dead') { if (this.dead > 0.6) { this.reset(); this.state = 'run'; } return true; }
      return false;
    },
    finish() { this.state = 'dead'; this.dead = 0; this.msg = pick(DEADMSG); this.best = Math.max(this.best, this.score); try { JING('over', this); } catch (_) {} },
    hurt(label, x, y) {
      this.lives--; this.flash = 0.45; this.shake = 0.7;
      this.floats.push({ t: label, x, y, age: 0, c: 'bad' });
      if (this.lives <= 0) this.finish(); else { try { if (soundOn) SKIT.play('hit', this); } catch (_) {} }
    },
    decay(dt) {
      this.shake = Math.max(0, this.shake - dt * 3); this.flash = Math.max(0, this.flash - dt * 2.5);
      this.floats.forEach(f => f.age += dt); this.floats = this.floats.filter(f => f.age < 0.8);
    }
  };

