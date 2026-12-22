  /* ===== AX: shared art kit. Colour mixing, cached sprites (paint once, stamp every frame) and a basket of painted fruit.
     AX.spr(key, w, h, paint) returns a canvas w x h CSS px at 2x; stamp it with AX.put(c, sprite, x, y, scale, angle) (centred).
     Keep keys few: sprites live as long as the page. ===== */
  const AX = {
    hex(h) { const n = parseInt(h.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; },
    mix(a, b, t) { if (a[0] !== '#' || a.length !== 7) return b; if (b[0] !== '#') return a; const A = AX.hex(a), B = AX.hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); },
    lt: (a, t) => AX.mix(a, '#ffffff', t), dk: (a, t) => AX.mix(a, '#000000', t),
    solid: (a, d) => typeof a === 'string' && a[0] === '#' && a.length === 7 ? a : d,
    C: new Map(),
    spr(key, w, h, paint) {
      let o = AX.C.get(key); if (o) return o;
      o = document.createElement('canvas'); o.width = Math.max(2, Math.ceil(w * 2)); o.height = Math.max(2, Math.ceil(h * 2)); o.sw = w; o.sh = h;
      const x = o.getContext('2d'); x.scale(2, 2); paint(x, w, h); AX.C.set(key, o); return o;
    },
    put(c, o, x, y, s, a) { s = s || 1; if (a) { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(o, -o.sw * s / 2, -o.sh * s / 2, o.sw * s, o.sh * s); c.restore(); } else c.drawImage(o, x - o.sw * s / 2, y - o.sh * s / 2, o.sw * s, o.sh * s); },
    /* outlined text: o = { al, st (outline colour), lw } ; f = a font string from the game */
    out(c, s, x, y, f, z, col, o) { o = o || {}; c.font = f; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = o.lw || Math.max(2.5, z * 0.22); c.strokeStyle = o.st || '#12101c'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); },
    /* a soft round light, cached per colour */
    glow(c, x, y, r, col, a) { const o = AX.spr('glow' + col, 64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32), h = AX.hex(col).join(','); q.addColorStop(0, 'rgba(' + h + ',.85)'); q.addColorStop(0.35, 'rgba(' + h + ',.32)'); q.addColorStop(1, 'rgba(' + h + ',0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }); c.globalAlpha = a == null ? 1 : a; c.drawImage(o, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; },
    /* words the endless generator hands to games -> a little picture */
    PIC: { STAR: '⭐', MOON: '🌙', ORB: '🔮', EGG: '🥚', TACO: '🌮', PIE: '🥧', BUN: '🥯', FISH: '🐟', PEARL: '🦪', SHELL: '🐚', CAKE: '🍰', CANDY: '🍬', DONUT: '🍩', COOKIE: '🍪', CORN: '🌽', APPLE: '🍎', MILK: '🥛', ROSE: '🌹', TULIP: '🌷', DAISY: '🌼', GOAL: '⚽', WIN: '🏆', MVP: '🏅', NOTE: '🎵', BEAT: '🥁', CHORD: '🎸', GOLD: '🪙', GEM: '💎', CROWN: '👑', TAXI: '🚕', COIN: '🪙', TIP: '💵', SUN: '🌞', RAIN: '🌧️', BREEZE: '🍃', BANANA: '🍌', MANGO: '🥭', LEAF: '🍀', BOLT: '🔩', CHIP: '💾', GEAR: '⚙️', TEA: '🍵', COCOA: '☕', CAT: '🐱', DECK: '🛹', TRICK: '🎩', FLIP: '🥞' },
    pic(word, size) { const e = AX.PIC[word]; return e ? AX.spr('pic' + word + size, size, size, (x, w, h) => { x.font = Math.round(size * 0.8) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, w / 2, h / 2 + size * 0.05); }) : null; },
    /* fruit: skin colour, flesh, juice, and how to paint the outside and the cut face, in a circle of radius 1 */
    FRUIT: {
      melon: { s: 1.35, skin: '#2f8f3a', rim: '#d9f2b0', flesh: '#ff4d5e', juice: '#ff4d5e', seeds: '#2a1512' },
      orange: { s: 1, skin: '#ff9a1f', rim: '#ffe2ae', flesh: '#ffae3b', juice: '#ffa62b', wedge: 1 },
      lemon: { s: 0.95, skin: '#ffdc2e', rim: '#fff6c4', flesh: '#ffe76a', juice: '#ffe23d', wedge: 1 },
      lime: { s: 0.86, skin: '#57b52c', rim: '#eaffc8', flesh: '#a7e35b', juice: '#9ade45', wedge: 1 },
      kiwi: { s: 0.86, skin: '#8a6238', rim: '#8a6238', flesh: '#8ed23e', juice: '#8ed23e', kiwi: 1 },
      apple: { s: 1, skin: '#e0252f', rim: '#e0252f', flesh: '#fff3d1', juice: '#ffe9a8', core: 1 },
      peach: { s: 1, skin: '#ffa56b', rim: '#ff9a5a', flesh: '#ffc56e', juice: '#ffb95a', pit: '#7a3a1c' },
      plum: { s: 0.86, skin: '#6b2f8f', rim: '#6b2f8f', flesh: '#ffb24a', juice: '#b04ad6', pit: '#5a2a1a' },
      berry: { s: 0.86, skin: '#f02b43', rim: '#f02b43', flesh: '#ffb3b8', juice: '#ff3b52', berry: 1 },
      coco: { s: 1.05, skin: '#6a4327', rim: '#6a4327', flesh: '#ffffff', juice: '#f4fbff', coco: 1 },
    },
    WORDF: { PEACH: 'peach', KIWI: 'kiwi', LIME: 'lime', PLUM: 'plum', APPLE: 'apple', PEAR: 'lime', CHERRY: 'berry', LEMON: 'lemon' },
    fruit(k) { return AX.spr('fr' + k, 96, 96, x => { const F = AX.FRUIT[k]; x.translate(48, 48); x.scale(40, 40); AX.whole(x, k, F); }); },
    whole(x, k, F) {
      const shp = () => { x.beginPath(); if (k === 'lemon') { x.ellipse(0, 0, 0.98, 0.8, 0, 0, TAU); x.moveTo(1.12, 0); x.ellipse(0.95, 0, 0.18, 0.16, 0, 0, TAU); x.moveTo(-0.78, 0); x.ellipse(-0.95, 0, 0.18, 0.16, 0, 0, TAU); } else if (k === 'berry') { x.moveTo(0, 1.02); x.bezierCurveTo(-0.7, 0.7, -1.12, -0.05, -0.84, -0.52); x.bezierCurveTo(-0.6, -0.9, -0.2, -0.72, 0, -0.66); x.bezierCurveTo(0.2, -0.72, 0.6, -0.9, 0.84, -0.52); x.bezierCurveTo(1.12, -0.05, 0.7, 0.7, 0, 1.02); } else if (k === 'apple') { x.moveTo(0, -0.7); x.bezierCurveTo(0.5, -1.1, 1.15, -0.7, 1, 0.1); x.bezierCurveTo(0.9, 0.75, 0.45, 1.1, 0, 0.9); x.bezierCurveTo(-0.45, 1.1, -0.9, 0.75, -1, 0.1); x.bezierCurveTo(-1.15, -0.7, -0.5, -1.1, 0, -0.7); } else if (k === 'kiwi') x.ellipse(0, 0, 1, 0.86, 0, 0, TAU); else x.arc(0, 0, 1, 0, TAU); };
      const g = x.createRadialGradient(-0.35, -0.4, 0.1, 0, 0, 1.15); g.addColorStop(0, AX.lt(F.skin, 0.38)); g.addColorStop(0.45, F.skin); g.addColorStop(1, AX.dk(F.skin, 0.38));
      shp(); x.fillStyle = g; x.fill(); x.save(); shp(); x.clip();
      if (k === 'melon') { x.lineCap = 'round'; for (let i = -3; i <= 3; i++) { x.strokeStyle = AX.dk(F.skin, 0.42); x.lineWidth = 0.11; x.beginPath(); for (let t = -1; t <= 1.01; t += 0.1) { const yy = t, xx = i * 0.31 * Math.sqrt(Math.max(0, 1 - t * t)) + Math.sin(t * 13 + i) * 0.035; t === -1 ? x.moveTo(xx, yy) : x.lineTo(xx, yy); } x.stroke(); } }
      if (F.wedge) { x.fillStyle = 'rgba(120,60,0,.13)'; const r = mulberry(5); for (let i = 0; i < 60; i++) { x.beginPath(); x.arc(r() * 2 - 1, r() * 2 - 1, 0.025, 0, TAU); x.fill(); } }
      if (k === 'kiwi' || k === 'coco') { x.strokeStyle = 'rgba(40,20,5,.35)'; x.lineWidth = 0.03; const r = mulberry(9); for (let i = 0; i < 90; i++) { const a = r() * 2 - 1, b = r() * 2 - 1; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 0.1 * (r() - 0.3), b + 0.13); x.stroke(); } }
      if (k === 'coco') { x.fillStyle = '#2c180b'; [[-0.2, -0.45], [0.2, -0.45], [0, -0.15]].forEach(p => { x.beginPath(); x.ellipse(p[0], p[1], 0.1, 0.12, 0, 0, TAU); x.fill(); }); }
      if (k === 'berry') { x.fillStyle = '#ffd766'; for (let yy = -0.4; yy < 0.9; yy += 0.24) for (let xx = -0.8 + ((yy * 10 | 0) % 2 ? 0.14 : 0); xx < 0.9; xx += 0.28) { x.beginPath(); x.ellipse(xx, yy, 0.035, 0.06, 0, 0, TAU); x.fill(); } }
      if (k === 'peach' || k === 'plum') { const b = x.createRadialGradient(0.45, 0.2, 0, 0.45, 0.2, 0.9); b.addColorStop(0, k === 'peach' ? 'rgba(240,70,60,.55)' : 'rgba(180,90,230,.4)'); b.addColorStop(1, 'rgba(240,70,60,0)'); x.fillStyle = b; x.fillRect(-1, -1, 2, 2); x.strokeStyle = 'rgba(90,20,10,.35)'; x.lineWidth = 0.06; x.beginPath(); x.moveTo(0, -1); x.quadraticCurveTo(-0.5, -0.1, -0.05, 0.95); x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(-0.42, -0.48, 0.22, 0.12, -0.7, 0, TAU); x.fill(); x.restore();
      const leaf = (a, l) => { x.save(); x.rotate(a); x.fillStyle = '#4fae35'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.5, -l * 0.42, l, 0); x.quadraticCurveTo(l * 0.5, l * 0.32, 0, 0); x.fill(); x.restore(); };
      if (k === 'berry') { x.save(); x.translate(0, -0.68); for (let i = 0; i < 6; i++) leaf(i * 1.05 + 0.3, 0.42); x.restore(); }
      if (k === 'apple' || k === 'peach' || k === 'plum') { x.save(); x.translate(0, k === 'apple' ? -0.72 : -0.95); x.strokeStyle = '#5b3a1e'; x.lineWidth = 0.09; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0.05); x.quadraticCurveTo(0.02, -0.15, 0.1, -0.25); x.stroke(); leaf(-0.35, 0.5); x.restore(); }
      if (F.wedge && k !== 'lemon') { x.fillStyle = '#4c7a22'; x.beginPath(); x.arc(0.05, -0.86, 0.08, 0, TAU); x.fill(); }
    },
    /* the cut face, a flat disc of radius 1 (squash it yourself for perspective) */
    face(x, k) {
      const F = AX.FRUIT[k]; x.beginPath(); x.arc(0, 0, 1, 0, TAU); x.fillStyle = F.skin; x.fill(); x.beginPath(); x.arc(0, 0, 0.93, 0, TAU); x.fillStyle = F.rim; x.fill(); x.beginPath(); x.arc(0, 0, F.rim === F.skin ? 0.9 : 0.8, 0, TAU); x.fillStyle = F.flesh; x.fill();
      if (F.wedge) { x.strokeStyle = F.rim; x.lineWidth = 0.07; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 0.8, Math.sin(a) * 0.8); x.stroke(); } }
      if (F.seeds) { x.fillStyle = F.seeds; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 2 ? 0.55 : 0.35; x.beginPath(); x.ellipse(Math.cos(a) * r, Math.sin(a) * r, 0.07, 0.045, a, 0, TAU); x.fill(); } }
      if (F.kiwi) { x.fillStyle = '#f3ffd6'; x.beginPath(); x.arc(0, 0, 0.28, 0, TAU); x.fill(); x.fillStyle = '#1d2a10'; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; x.beginPath(); x.ellipse(Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0.07, 0.035, a, 0, TAU); x.fill(); } }
      if (F.pit) { x.fillStyle = F.pit; x.beginPath(); x.ellipse(0, 0, 0.32, 0.36, 0, 0, TAU); x.fill(); }
      if (F.core) { x.fillStyle = '#e9d39a'; x.beginPath(); x.arc(0, 0, 0.3, 0, TAU); x.fill(); x.fillStyle = '#4a2512'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; x.beginPath(); x.ellipse(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0.08, 0.05, a, 0, TAU); x.fill(); } }
      if (F.berry) { x.fillStyle = '#fff1f1'; x.beginPath(); x.arc(0, 0, 0.36, 0, TAU); x.fill(); }
      if (F.coco) { x.fillStyle = '#dfe9ee'; x.beginPath(); x.arc(0, 0, 0.62, 0, TAU); x.fill(); }
    },
    /* half of a cut fruit: the cut runs along x, this half hangs below it (side 1) or above it (side -1) */
    half(k, side, rot) { rot = (Math.round(rot / 0.5) * 0.5) % TAU; return AX.spr('hf' + k + side + rot.toFixed(1), 96, 96, x => { x.translate(48, 48); x.scale(40, 40); x.save(); x.beginPath(); x.rect(-1.3, side > 0 ? 0 : -1.3, 2.6, 1.3); x.clip(); x.rotate(rot); AX.whole(x, k, AX.FRUIT[k]); x.restore(); x.save(); x.scale(1, 0.34); AX.face(x, k); x.restore(); }); },
  };
