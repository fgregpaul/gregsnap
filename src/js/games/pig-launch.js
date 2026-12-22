  /* ===== Pig Launch: the pigs want their straw, stick and brick houses back from the wolves. Pull back anywhere, let go,
     tap in the air for the pig's trick. Real rigid bodies: boxes and circles, SAT contacts, impulses with warm starting.
     World units: 360 wide, ground at y = 0, up is negative. LEVELS is a small recipe per level; every level was checked
     beatable by a bot (see pig-launch.md). Re-skinned copies aim at their own thing (label). ===== */
  const RIG = (() => { /* a tiny 2D physics engine. body: {x,y,a,vx,vy,w, hw,hh | r, im,ii, fr,re}; im = 0 means it doesn't move */
    const box = (x, y, hw, hh, d, o) => { const m = 4 * hw * hh * d; return Object.assign({ x, y, a: 0, vx: 0, vy: 0, w: 0, hw, hh, r: 0, m, im: 1 / m, ii: 3 / (m * (hw * hw + hh * hh)), fr: 0.6, re: 0.02, R: Math.hypot(hw, hh) }, o); };
    const ball = (x, y, r, d, o) => { const m = Math.PI * r * r * d; return Object.assign({ x, y, a: 0, vx: 0, vy: 0, w: 0, r, m, im: 1 / m, ii: 2 / (m * r * r), fr: 0.55, re: 0.22, R: r }, o); };
    const cb = (c, b) => { /* circle c against box b: normal points from b to c */
      const s = Math.sin(b.a), k = Math.cos(b.a), dx = c.x - b.x, dy = c.y - b.y, lx = dx * k + dy * s, ly = -dx * s + dy * k; let px = clamp(lx, -b.hw, b.hw), py = clamp(ly, -b.hh, b.hh), nx, ny, d;
      if (px === lx && py === ly) { const ex = b.hw - Math.abs(lx), ey = b.hh - Math.abs(ly); if (ex < ey) { nx = Math.sign(lx) || 1; ny = 0; d = -ex; px = nx * b.hw; } else { nx = 0; ny = Math.sign(ly) || 1; d = -ey; py = ny * b.hh; } }
      else { nx = lx - px; ny = ly - py; d = Math.hypot(nx, ny); if (d > c.r) return null; nx /= d; ny /= d; }
      return { n: [nx * k - ny * s, nx * s + ny * k], p: [[b.x + px * k - py * s, b.y + px * s + py * k, c.r - d]] };
    };
    const ax = b => { const s = Math.sin(b.a), k = Math.cos(b.a); return [[k, s], [-s, k]]; };
    const bb = (A, B) => { /* boxes: normal from A to B, up to two contact points */
      const aA = ax(A), aB = ax(B), d = [B.x - A.x, B.y - A.y]; let best = 1e9, ref = 0, N = null;
      const ext = (b, a, n) => Math.abs(a[0][0] * n[0] + a[0][1] * n[1]) * b.hw + Math.abs(a[1][0] * n[0] + a[1][1] * n[1]) * b.hh;
      for (let i = 0; i < 4; i++) { const n = i < 2 ? aA[i] : aB[i - 2], ds = d[0] * n[0] + d[1] * n[1], o = ext(A, aA, n) + ext(B, aB, n) - Math.abs(ds); if (o <= 0) return null; if (o < best - (i >= 2 ? 0.05 : 0)) { best = o; ref = i; N = ds < 0 ? [-n[0], -n[1]] : n; } }
      const P = ref < 2 ? A : B, Q = ref < 2 ? B : A, aP = ref < 2 ? aA : aB, aQ = ref < 2 ? aB : aA, n = ref < 2 ? N : [-N[0], -N[1]], ri = ref % 2;
      const hP = ri ? P.hh : P.hw, sP = ri ? P.hw : P.hh, tg = [-n[1], n[0]];
      const q0 = aQ[0][0] * n[0] + aQ[0][1] * n[1], q1 = aQ[1][0] * n[0] + aQ[1][1] * n[1], qi = Math.abs(q0) > Math.abs(q1) ? 0 : 1, sg = (qi ? q1 : q0) > 0 ? -1 : 1, qh = qi ? Q.hh : Q.hw, qs = qi ? Q.hw : Q.hh, qn = aQ[qi], qt = aQ[1 - qi];
      const cx = Q.x + qn[0] * sg * qh, cy = Q.y + qn[1] * sg * qh; let a = [cx + qt[0] * qs, cy + qt[1] * qs], b = [cx - qt[0] * qs, cy - qt[1] * qs];
      const u = p => (p[0] - P.x) * tg[0] + (p[1] - P.y) * tg[1]; let ua = u(a), ub = u(b);
      const cl = (p, q, up, uq, L) => { const t = (L - up) / (uq - up); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
      if (ua > ub) { [a, b] = [b, a]; [ua, ub] = [ub, ua]; } if (ub < -sP || ua > sP) return null; const a0 = a, b0 = b; if (ua < -sP) a = cl(a0, b0, ua, ub, -sP); if (ub > sP) b = cl(a0, b0, ua, ub, sP);
      const out = []; for (const p of [a, b]) { const dp = hP - ((p[0] - P.x) * n[0] + (p[1] - P.y) * n[1]); if (dp >= 0) out.push([p[0], p[1], dp]); }
      return out.length ? { n: N, p: out } : null;
    };
    return { box, ball,
      step(W, dt, G, onHit) {
        const B = W.B, old = W.con || new Map(), con = new Map(); for (const b of B) if (b.im && !W.sleep) b.vy += G * dt;
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
          const p = B[i], q = B[j]; if (!p.im && !q.im) continue; if (p.grp && p.grp === q.grp) continue; const st = p.big || q.big;
          if (st) { const m = p.big ? q : p, s = p.big ? p : q; if (s.y > 0 && m.y + m.R < 0) continue; } else { const dx = p.x - q.x, dy = p.y - q.y, r = p.R + q.R; if (dx * dx + dy * dy > r * r) continue; }
          let h; if (p.r && q.r) { const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, o = p.r + q.r - d; if (o <= 0) continue; h = { n: [dx / d, dy / d], p: [[p.x + dx / d * p.r, p.y + dy / d * p.r, o]] }; }
          else if (p.r) { h = cb(p, q); if (h) h.n = [-h.n[0], -h.n[1]]; } else if (q.r) h = cb(q, p); else h = bb(p, q);
          if (!h) continue; const key = p.id * 4096 + q.id, prev = old.get(key); h.a = p; h.b = q; h.mu = Math.sqrt(p.fr * q.fr);
          h.c = h.p.map(k => { const c = { x: k[0], y: k[1], d: k[2], pn: 0, pt: 0 }, n = h.n; if (prev) for (const o of prev.c) if (Math.abs(o.x - c.x) + Math.abs(o.y - c.y) < 4) { c.pn = o.pn; c.pt = o.pt; break; }
            c.ra = [c.x - p.x, c.y - p.y]; c.rb = [c.x - q.x, c.y - q.y]; const ca = c.ra[0] * n[1] - c.ra[1] * n[0], cbb = c.rb[0] * n[1] - c.rb[1] * n[0], ta = c.ra[0] * n[0] + c.ra[1] * n[1], tb = c.rb[0] * n[0] + c.rb[1] * n[1];
            c.mn = 1 / (p.im + q.im + ca * ca * p.ii + cbb * cbb * q.ii); c.mt = 1 / (p.im + q.im + ta * ta * p.ii + tb * tb * q.ii);
            const vn = (q.vx - q.w * c.rb[1] - p.vx + p.w * c.ra[1]) * n[0] + (q.vy + q.w * c.rb[0] - p.vy - p.w * c.ra[0]) * n[1]; c.vn = vn; c.bias = 0.16 / dt * Math.max(0, c.d - 0.35) + (vn < -40 ? -vn * Math.max(p.re, q.re) : 0); return c; });
          con.set(key, h);
        }
        const app = (h, c, x, y) => { const p = h.a, q = h.b; p.vx -= x * p.im; p.vy -= y * p.im; p.w -= (c.ra[0] * y - c.ra[1] * x) * p.ii; q.vx += x * q.im; q.vy += y * q.im; q.w += (c.rb[0] * y - c.rb[1] * x) * q.ii; };
        for (const h of con.values()) for (const c of h.c) app(h, c, h.n[0] * c.pn - h.n[1] * c.pt, h.n[1] * c.pn + h.n[0] * c.pt);
        for (let it = 0; it < 10; it++) for (const h of con.values()) { const p = h.a, q = h.b, n = h.n; for (const c of h.c) {
          let vx = q.vx - q.w * c.rb[1] - p.vx + p.w * c.ra[1], vy = q.vy + q.w * c.rb[0] - p.vy - p.w * c.ra[0], o = c.pn; c.pn = Math.max(0, o + c.mn * (c.bias - (vx * n[0] + vy * n[1]))); let j = c.pn - o; app(h, c, n[0] * j, n[1] * j);
          vx = q.vx - q.w * c.rb[1] - p.vx + p.w * c.ra[1]; vy = q.vy + q.w * c.rb[0] - p.vy - p.w * c.ra[0]; o = c.pt; const L = h.mu * c.pn; c.pt = clamp(o - c.mt * (-vx * n[1] + vy * n[0]), -L, L); j = c.pt - o; app(h, c, -n[1] * j, n[0] * j); } }
        for (const b of B) if (b.im) { b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; b.w *= b.r ? 0.985 : 0.997; }
        W.con = con; if (onHit) for (const h of con.values()) { let v = 0, J = 0; for (const c of h.c) { v = Math.max(v, -c.vn); J += c.pn; } if (v > 45) onHit(h.a, h.b, J, v, h.c[0]); }
      } };
  })();

  /* tower recipe: [x, [floors...], wolf on the roof?]; a floor = [span, height, material, wolf inside, roof shape] ; S straw, W sticks, K brick, I iron-free glass (ice) */
  const PIGLV = [
    { p: 'aaa', t: [[250, [[54, 46, 'S', 1]]]] },
    { p: 'aaa', t: [[225, [[46, 40, 'S', 1]]], [300, [[46, 70, 'S', 1]]]] },
    { p: 'aaaa', t: [[260, [[60, 50, 'W', 1], [50, 40, 'S', 1]]]] },
    { p: 'aba', t: [[215, [[36, 80, 'W', 0]], 1], [295, [[56, 46, 'W', 1], [44, 42, 'S', 1]]]] },
    { p: 'bbaa', t: [[250, [[96, 44, 'W', 1], [70, 42, 'W', 1], [40, 40, 'S', 1]]]] },
    { p: 'caac', t: [[210, [[34, 40, 'S', 1]]], [260, [[34, 64, 'W', 1]]], [315, [[34, 96, 'S', 1]]]] },
    { p: 'cbaa', t: [[245, [[60, 42, 'K', 1], [54, 42, 'W', 1]]], [325, [[30, 130, 'W', 0]], 1]] },
    { p: 'daad', t: [[230, [[50, 44, 'W', 1], [50, 44, 'W', 1], [50, 44, 'S', 1]]], [320, [[34, 60, 'K', 1]]]] },
    { p: 'dbca', t: [[265, [[110, 46, 'K', 1], [80, 44, 'W', 1], [50, 42, 'W', 1], [26, 34, 'S', 0]], 1]] },
    { p: 'ddbb', t: [[205, [[30, 110, 'K', 0]], 1], [285, [[66, 48, 'K', 1], [60, 46, 'W', 1], [54, 44, 'W', 1]]]] },
    { p: 'ebaa', t: [[250, [[60, 46, 'K', 1], [60, 46, 'K', 1]]], [325, [[36, 50, 'W', 1], [36, 50, 'W', 1], [36, 50, 'S', 1]]]] },
    { p: 'eecb', t: [[215, [[44, 40, 'K', 1], [40, 40, 'W', 1]]], [280, [[44, 60, 'K', 1], [40, 60, 'W', 1]]], [336, [[30, 150, 'S', 0]], 1]] },
    { p: 'dedbc', t: [[255, [[120, 44, 'K', 1], [96, 42, 'K', 1], [72, 42, 'W', 1], [48, 40, 'W', 1]], 1]] },
    { p: 'ebdeb', t: [[215, [[46, 48, 'K', 1], [46, 48, 'K', 0], [46, 48, 'W', 1]], 1], [310, [[54, 48, 'K', 1], [54, 48, 'K', 1], [54, 48, 'W', 1]]]] },
    { p: 'eebddc', t: [[260, [[130, 54, 'K', 2], [100, 46, 'K', 1], [70, 44, 'K', 1], [44, 42, 'W', 1], [24, 40, 'S', 0]], 1]] },
  ];
  function makeSling(sk, label) {
    const hand = !label || label === 'PIG', KEY = 'piglaunch' + (hand ? '' : sk.name), G = 620, SX = 62, SY = -74, MAXP = 74, PW = 8.6;
    const MAT = { S: { d: 0.0011, hp: 11, c: '#f0c552', n: 'straw' }, W: { d: 0.002, hp: 30, c: '#b77a42', n: 'stick' }, K: { d: 0.0036, hp: 85, c: '#c65b46', n: 'brick' } };
    const PIG = { a: { r: 10, d: 0.0046, c: '#ff9db0', n: 'PIP', h: 'no trick, all heart' }, b: { r: 14.5, d: 0.0066, c: '#d9798f', n: 'TANK', h: 'heavy. tap: slam down' }, c: { r: 10, d: 0.0046, c: '#ffb9a0', n: 'TRIPLETS', h: 'tap: split in three' }, d: { r: 10, d: 0.005, c: '#ff8296', n: 'ROCKET', h: 'tap: rocket boost' }, e: { r: 11.5, d: 0.005, c: '#ff6d6d', n: 'BOOM', h: 'tap: explode' } };
    const F = (s, w) => (w || 900) + ' ' + Math.max(6, s).toFixed(1) + 'px ' + (hand ? '"Baloo 2","Fredoka","Arial Rounded MT Bold",sans-serif' : sk.font);
    const PATT = {}; let bg = null, uid = 1;
    const tex = (c, m, w, h) => { /* one painted sprite per block size */
      return AX.spr('pl' + m + (w | 0) + '_' + (h | 0), w + 2, h + 2, x => { x.translate(1, 1); const M = MAT[m], r = mulberry(w * 7 + h * 13 | 0), L = w > h; x.beginPath(); x.roundRect ? x.roundRect(0, 0, w, h, m === 'K' ? 1.5 : 3) : x.rect(0, 0, w, h); x.fillStyle = M.c; x.fill(); x.save(); x.clip();
        if (m === 'S') { for (let i = 0; i < (w + h) * 1.3; i++) { x.strokeStyle = pick(['#ffe08a', '#d79b2e', '#f8d469', '#c98a22']); x.lineWidth = 0.8; const a = r() * w, b = r() * h; x.beginPath(); x.moveTo(a, b); L ? x.lineTo(a + 8, b + r() * 3 - 1.5) : x.lineTo(a + r() * 3 - 1.5, b + 8); x.stroke(); } x.strokeStyle = '#b0432e'; x.lineWidth = 2; for (const t of [0.25, 0.75]) { x.beginPath(); L ? (x.moveTo(w * t, 0), x.lineTo(w * t, h)) : (x.moveTo(0, h * t), x.lineTo(w, h * t)); x.stroke(); } }
        else if (m === 'W') { for (let i = 0; i < 7; i++) { x.strokeStyle = i % 2 ? '#8f5a2b' : '#d49a5c'; x.lineWidth = 0.9; const t = r(); x.beginPath(); L ? (x.moveTo(0, h * t), x.bezierCurveTo(w * 0.3, h * t + 2, w * 0.6, h * t - 2, w, h * t)) : (x.moveTo(w * t, 0), x.bezierCurveTo(w * t + 2, h * 0.3, w * t - 2, h * 0.6, w * t, h)); x.stroke(); } x.fillStyle = '#6e4220'; [[3, 3], [w - 3, h - 3]].forEach(p => { x.beginPath(); x.arc(p[0], p[1], 1, 0, TAU); x.fill(); }); }
        else { x.fillStyle = '#e9cdb8'; const bh = 4.6; for (let y = 0, k = 0; y < h; y += bh, k++) { x.fillRect(0, y - 0.45, w, 0.9); for (let q = (k % 2) * 5; q < w; q += 10) x.fillRect(q - 0.4, y, 0.8, bh); } }
        x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(0, 0, w, 1.6); x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, h - 1.6, w, 1.6); x.restore(); x.beginPath(); x.roundRect ? x.roundRect(0.5, 0.5, w - 1, h - 1, 2.5) : x.rect(0, 0, w, h); x.strokeStyle = 'rgba(60,25,10,.6)'; x.lineWidth = 1.1; x.stroke(); });
    };
    const drawPig = (c, k, r, blink, mood) => { const P = PIG[k], col = hand ? P.c : sk.pal['abcde'.indexOf(k) % sk.pal.length]; const s = r / 20; c.save(); c.scale(s, s);
      if (hand) { c.fillStyle = AX.dk(AX.solid(col, '#ff9db0'), 0.12); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 6, -17); c.lineTo(q * 17, -24); c.lineTo(q * 17, -9); c.closePath(); c.fill(); } }
      const g = c.createRadialGradient(-6, -8, 2, 0, 0, 22); g.addColorStop(0, AX.lt(AX.solid(col, '#ff9db0'), 0.4)); g.addColorStop(0.6, col); g.addColorStop(1, AX.dk(AX.solid(col, '#ff9db0'), 0.22)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.fill(); c.strokeStyle = 'rgba(90,20,40,.75)'; c.lineWidth = 1.8; c.stroke();
      if (k === 'b') { c.fillStyle = '#7d8696'; c.beginPath(); c.arc(0, 0, 20.5, Math.PI * 1.08, Math.PI * 1.92); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c3cad6'; for (const q of [-10, 0, 10]) { c.beginPath(); c.arc(q, -11, 1.6, 0, TAU); c.fill(); } }
      if (k === 'd') { c.fillStyle = '#e2433a'; c.fillRect(-20, -10.5, 40, 4.4); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-18, 4); c.lineTo(-30, 0); c.lineTo(-18, -4); c.fill(); }
      if (k === 'e') { c.strokeStyle = '#6b4a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(2, -28, 8, -28); c.stroke(); c.fillStyle = Math.random() < 0.5 ? '#ffd23f' : '#ff7a1f'; c.beginPath(); c.arc(9, -28, 3.4, 0, TAU); c.fill(); }
      for (const q of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(q * 7.5, -5, 4.6, 0, TAU); c.fill(); c.fillStyle = '#26121a'; if (blink) c.fillRect(q * 7.5 - 4.4, -5.6, 8.8, 1.8); else { c.beginPath(); c.arc(q * 7.5 + 1.2, -5, 2.4, 0, TAU); c.fill(); } }
      if (k === 'c' || k === 'e' || mood) { c.strokeStyle = '#5a1f2c'; c.lineWidth = 2; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 3, -9); c.lineTo(q * 12, -13); c.stroke(); } }
      if (hand) { c.fillStyle = AX.lt(AX.solid(col, '#ff9db0'), 0.25); c.beginPath(); c.ellipse(1, 5, 8.5, 6.2, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(120,30,60,.7)'; c.lineWidth = 1.3; c.stroke(); c.fillStyle = '#a23a57'; for (const q of [-2.5, 4.5]) { c.beginPath(); c.ellipse(q, 5, 1.5, 2.4, 0, 0, TAU); c.fill(); } } c.restore(); };
    const drawWolf = (c, b, t) => { const s = b.r / 20; c.save(); c.scale(s, s); if (!hand) { const o = AX.pic(label, 96); if (o) { AX.put(c, o, 0, 0, 0.55); c.restore(); return; } }
      const bd = b.hp < b.hp0 * 0.6, col = b.boss ? '#5b6076' : '#8b93a8'; c.fillStyle = AX.dk(col, 0.25); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 4, -16); c.lineTo(q * 15, -31); c.lineTo(q * 19, -8); c.closePath(); c.fill(); }
      const g = c.createRadialGradient(-6, -8, 2, 0, 0, 22); g.addColorStop(0, AX.lt(col, 0.3)); g.addColorStop(1, AX.dk(col, 0.2)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.fill(); c.strokeStyle = 'rgba(25,25,45,.8)'; c.lineWidth = 1.8; c.stroke();
      c.fillStyle = '#e6e8f0'; c.beginPath(); c.ellipse(0, 8, 13, 9.5, 0, 0, TAU); c.fill(); c.fillStyle = '#1e1e2c'; c.beginPath(); c.ellipse(0, 2, 4.4, 3.2, 0, 0, TAU); c.fill(); c.strokeStyle = '#1e1e2c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-8, 10); c.quadraticCurveTo(0, bd ? 6 : 15, 8, 10); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-5, 11.5); c.lineTo(-3, 16); c.lineTo(-1, 12.5); c.moveTo(5, 11.5); c.lineTo(3, 16); c.lineTo(1, 12.5); c.fill();
      const bl = Math.sin(t * 1.3 + b.id * 2) > 0.985; for (const q of [-1, 1]) { c.fillStyle = '#ffe45c'; c.beginPath(); c.ellipse(q * 8, -5, 4.6, bl ? 0.8 : 3.8, q * 0.25, 0, TAU); c.fill(); c.fillStyle = '#14141f'; c.beginPath(); c.arc(q * 8 - 1.4, -4.8, bl ? 0 : 1.9, 0, TAU); c.fill(); c.strokeStyle = '#2b2b3d'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(q * 3, -7.5); c.lineTo(q * 13, -12); c.stroke(); }
      if (b.boss) { c.fillStyle = '#ffd23f'; c.strokeStyle = '#8a5a00'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-11, -17); c.lineTo(-13, -31); c.lineTo(-5, -24); c.lineTo(0, -34); c.lineTo(5, -24); c.lineTo(13, -31); c.lineTo(11, -17); c.closePath(); c.fill(); c.stroke(); } if (bd) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-15, 1); c.lineTo(-8, 5); c.moveTo(-8, 1); c.lineTo(-15, 5); c.stroke(); } c.restore(); };
    return Object.assign({
      sk, hold: true, noVeil: true, fsAspect: 0.62, title: 'Pig Launch', how: 'Pull back, let go. Tap in the air for a trick.', state: 'ready', scr: 'menu', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], W: null, lv: 0, t: 0, parts: [], drag: null,
      layout() { bg = null; this.S = this.w / 360; this.gy = this.h - 58 * this.S; },
      sv() { return this._sv || (this._sv = QG.load(KEY, { s: [] })); },
      reset() { if (this.scr === 'play' && this.state === 'dead') { this.load(this.lv); return; } this.scr = 'menu'; this.state = 'ready'; this.parts = []; this.floats = []; this.world = null; this.drag = null; },
      enter() { if (this.scr !== 'play') this.reset(); },
      load(n) {
        const L = PIGLV[n], B = []; this.lv = n; this.scr = 'play'; this.state = 'run'; this.score = 0; this.parts = []; this.floats = []; this.trailOld = []; this.trail = []; this.res = null; this.calm = 0; this.over = 0; this.air = null; this.resT = 0; this.shots = 0; this.tip = 0;
        const add = b => { b.id = uid = (uid % 4000) + 1; B.push(b); return b; };
        add({ x: 180, y: 60, a: 0, vx: 0, vy: 0, w: 0, hw: 2000, hh: 60, r: 0, im: 0, ii: 0, m: 1e9, fr: 0.8, re: 0.1, R: 9999, big: 1 });
        const blk = (x, bot, w, h, m) => add(RIG.box(x, bot - h / 2, w / 2, h / 2, MAT[m].d, { mt: m, hp: MAT[m].hp * (0.6 + Math.sqrt(w * h) / 45), tw: w, th: h })), wolf = (x, bot, big) => { const r = big ? 17 : 11.5; const b = add(RIG.ball(x, bot - r, r, 0.0024, { wolf: 1, boss: big, re: 0.1, fr: 0.9 })); b.hp = b.hp0 = big ? 60 : 13; return b; };
        for (const [x, fl, top] of L.t) { let y = 0; for (const [sp, h, m, wf] of fl) { const T = 9; blk(x - sp / 2 + T / 2, y, T, h, m); blk(x + sp / 2 - T / 2, y, T, h, m); if (wf) wolf(x, y, wf === 2); if (sp > 90) blk(x - sp / 4, y, T, h, m), blk(x + sp / 4, y, T, h, m); y -= h; blk(x, y, sp + 8, T, m); y -= T; } if (top) wolf(x, y); }
        this.world = { B, sleep: true }; this.pigs = L.p.split(''); this.nextPig(); try { JING('start', this); } catch (_) {}
      },
      nextPig() { this.cur = this.pigs.shift() || null; this.air = null; this.hop = 0; },
      wolves() { return this.world.B.filter(b => b.wolf).length; },
      launch(px, py) {
        const P = PIG[this.cur], b = RIG.ball(SX + px, SY + py, P.r, P.d, { pig: this.cur, id: uid = (uid % 4000) + 1, vx: -px * PW, vy: -py * PW, born: this.t }); this.world.B.push(b); this.air = b; this.trick = this.cur !== 'a'; this.trailOld = this.trail; this.trail = []; this.shots++; this.airT = 0; this.touched = false; this.cur = null;
        sfx(240, 0.18, 0.09, 'triangle'); setTimeout(() => sfx(520, 0.16, 0.06, 'square'), 50); buzz(12);
      },
      useTrick() {
        const b = this.air; if (!b || !this.trick) return; this.trick = false; const v = Math.hypot(b.vx, b.vy) || 1; this.puff(b.x, b.y, 10, ['#fff', '#ffe9c4']);
        if (b.pig === 'b') { b.vx *= 0.25; b.vy = 900; sfx(110, 0.2, 0.09, 'sawtooth'); } else if (b.pig === 'd') { b.vx = b.vx / v * 980; b.vy = b.vy / v * 980; b.jet = 0.5; sfx(180, 0.4, 0.08, 'sawtooth'); }
        else if (b.pig === 'c') { const g = uid + 5000; b.grp = g; for (const s of [-1, 1]) { const n = RIG.ball(b.x, b.y, b.r * 0.92, PIG.c.d, { pig: 'c', id: uid = (uid % 4000) + 1, grp: g, born: this.t }), a = Math.atan2(b.vy, b.vx) + s * 0.22; n.vx = Math.cos(a) * v; n.vy = Math.sin(a) * v; this.world.B.push(n); } setTimeout(() => { if (this.world) this.world.B.forEach(q => { if (q.grp === g) q.grp = 0; }); }, 160); sfx(700, 0.1, 0.07, 'square'); }
        else if (b.pig === 'e') this.explode(b);
      },
      explode(b) { const R = 88; this.world.B = this.world.B.filter(q => q !== b); this.air = { x: b.x, y: b.y, vx: 0, vy: 0, gone: 1 }; this.world.sleep = false; this.shake = 1.4; sfx(55, 0.6, 0.15, 'sawtooth'); sfx(90, 0.35, 0.1, 'square'); buzz(60); this.puff(b.x, b.y, 46, ['#fff3b0', '#ffb33d', '#ff6a2b', '#6b5a55']); this.ring = { x: b.x, y: b.y, t: 0 };
        for (const q of this.world.B.slice()) { if (!q.im) continue; const dx = q.x - b.x, dy = q.y - b.y, d = Math.hypot(dx, dy); if (d > R + q.R * 0.5) continue; const k = 1 - Math.min(1, d / (R + q.R)), i = 520 * k / Math.sqrt(q.im ? Math.max(1, q.m * 0.9) : 1); q.vx += dx / (d || 1) * i; q.vy += dy / (d || 1) * i - 90 * k; q.w += rand(-5, 5) * k; this.harm(q, 95 * k); } },
      harm(b, d) { if (!b.hp || d <= 0) return; b.hp -= d; b.hurtT = 0.12; if (b.hp > 0) return; b.gone = 1; this.world.B = this.world.B.filter(q => q !== b); const P = b.wolf ? (b.boss ? 3000 : 1000) : { S: 50, W: 100, K: 200 }[b.mt]; this.score += P;
        if (b.wolf) { this.floats.push({ t: '+' + P, x: b.x, y: b.y - 14, age: -0.3, c: '#fff' }); this.puff(b.x, b.y, 18, ['#fff', '#cfd4e4', '#8b93a8']); sfx(420, 0.12, 0.08, 'square'); setTimeout(() => sfx(210, 0.2, 0.08, 'square'), 70); buzz(25); }
        else { const c = { S: ['#f0c552', '#ffe08a', '#c98a22'], W: ['#b77a42', '#8f5a2b', '#d49a5c'], K: ['#c65b46', '#8e3d2e', '#e9cdb8'] }[b.mt]; this.puff(b.x, b.y, 9, c, 1); if (this.t - (this.sT || 0) > 0.05) { this.sT = this.t; b.mt === 'S' ? sfx(900, 0.05, 0.04, 'sawtooth') : b.mt === 'W' ? sfx(240, 0.09, 0.07, 'square') : sfx(130, 0.14, 0.08, 'sawtooth'); } } },
      puff(x, y, n, cs, chunk) { for (let i = 0; i < n && this.parts.length < 240; i++) { const a = rand(0, TAU), v = rand(20, chunk ? 150 : 210); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0, L: rand(0.35, 0.85), s: rand(2, chunk ? 5 : 8), c: pick(cs), a: rand(0, 6), k: chunk }); } },
      btns() { const S = this.S; return { menu: { x: 10 * S, y: 10 * S, w: 38 * S, h: 38 * S }, redo: { x: 54 * S, y: 10 * S, w: 38 * S, h: 38 * S } }; },
      cell(i) { const w = this.w, g = 8 * this.S, cw = Math.min((w - 40 * this.S - g * 4) / 5, this.h * 0.13), x0 = (w - cw * 5 - g * 4) / 2, y0 = this.h * 0.4; return { x: x0 + (i % 5) * (cw + g), y: y0 + Math.floor(i / 5) * (cw * 1.1 + g), w: cw, h: cw * 1.1 }; },
      open(i) { return i === 0 || this.sv().s[i - 1] > 0; },
      ends() { const w = this.w, h = this.h, S = this.S, b = { w: 128 * S, h: 46 * S, y: h * 0.56 }; return [Object.assign({ x: w / 2 - 134 * S }, b), Object.assign({ x: w / 2 + 6 * S }, b)]; },
      toW(p) { return [p[0] / this.S, (p[1] - this.gy) / this.S]; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { const p = ptrPos(cv, e);
          if (this.scr === 'menu') { for (let i = 0; i < PIGLV.length; i++) if (QG.hit(this.cell(i), p)) { if (this.open(i)) this.load(i); else sfx(140, 0.12, 0.06, 'square'); return; } let n = 0; while (n < PIGLV.length - 1 && this.sv().s[n] > 0) n++; this.load(n); return; }
          if (this.res && this.resT > 0.5) { const [a, b] = this.ends(); if (QG.hit(a, p)) this.load(this.lv); else if (QG.hit(b, p)) { if (this.res.win && this.lv < PIGLV.length - 1) this.load(this.lv + 1); else { this.scr = 'menu'; this.state = 'ready'; this.world = null; } } return; } if (this.res) return;
          const B = this.btns(); if (QG.hit(B.menu, p)) { this.scr = 'menu'; this.state = 'ready'; this.world = null; return; } if (QG.hit(B.redo, p)) { this.load(this.lv); return; }
          if (this.air) { this.useTrick(); return; } if (this.cur && this.hop >= 1) { try { cv.setPointerCapture(e.pointerId); } catch (_) {} this.drag = { x: p[0], y: p[1], dx: 0, dy: 0 }; } });
        cv.addEventListener('pointermove', e => { const d = this.drag; if (!d) return; const p = ptrPos(cv, e); let x = (p[0] - d.x) / this.S, y = (p[1] - d.y) / this.S; const l = Math.hypot(x, y); if (l > MAXP) { x *= MAXP / l; y *= MAXP / l; } if (Math.floor(l / 8) !== d.k && l < MAXP) { d.k = Math.floor(l / 8); sfx(150 + l * 3, 0.03, 0.025, 'triangle'); } d.dx = x; d.dy = y; });
        cv.addEventListener('pointerup', () => { const d = this.drag; this.drag = null; if (d && Math.hypot(d.dx, d.dy) > 14 && d.dx < 10) this.launch(d.dx, Math.min(d.dy, 62)); }); cv.addEventListener('pointercancel', () => { this.drag = null; });
      },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'Space') { if (this.scr === 'menu') { this.load(0); return true; } if (this.air) { this.useTrick(); return true; } } if (e.code === 'KeyR' && this.world) { this.load(this.lv); return true; } return false; },
      sim(dt) { if (!(dt > 0)) return;
        const W = this.world; RIG.step(W, dt, G, (a, b, J, v, c) => {
          if (W.sleep && (a.pig || b.pig) && !(a.big || b.big)) W.sleep = false; if ((a.pig || b.pig) && !this.touched) { this.touched = true; }
          for (const [q, o] of [[a, b], [b, a]]) { if (!q.hp || q.gone) continue; const rel = Math.min(o.big ? q.m : o.m, q.m * 4), d = v * Math.sqrt(rel) * (q.wolf ? 0.11 : 0.075) - (q.wolf ? 2.6 : 5); if (d > 0) this.harm(q, d * (o.pig ? 1.7 : 1)); }
          if (v > 120 && (a.pig || b.pig) && this.t - (this.hT || 0) > 0.08) { this.hT = this.t; sfx(150, 0.08, 0.06, 'square'); this.puff(c.x, c.y, 5, ['#fff', '#eadfca']); this.shake = Math.min(0.7, v / 700); } });
        if (W.sleep) for (const b of W.B) if (!b.pig) { b.vx = b.vy = b.w = 0; }
      },
      tick(dt) {
        this.t += dt; this.decay(dt); if (this.ring) { this.ring.t += dt; if (this.ring.t > 0.4) this.ring = null; } for (const p of this.parts) { p.t += dt; p.vy += (p.k ? 500 : 60) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 6; if (p.y > 0 && p.k) { p.y = 0; p.vy *= -0.3; p.vx *= 0.6; } } this.parts = this.parts.filter(p => p.t < p.L);
        const W = this.world; if (!W) return; if (this.cur) this.hop = Math.min(1, this.hop + dt * 3); if (this.res) this.resT += dt; if (this.state === 'dead') this.dead += dt;
        const n = 3; for (let i = 0; i < n; i++) this.sim(Math.min(dt, 1 / 40) / n);
        let mv = 0; for (const b of W.B) { if (!b.im) continue; if (b.hurtT > 0) b.hurtT -= dt; if (!W.sleep || b.pig) mv = Math.max(mv, Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.w) * 8); if (b.jet > 0) { b.jet -= dt; this.puff(b.x, b.y, 2, ['#ffd23f', '#ff7a1f', '#fff']); } if (b.x < -60 || b.x > 470 || b.y > 80) { if (b.wolf) this.harm(b, 999); else b.off = 1; } }
        W.B = W.B.filter(b => !b.off && !(b.pig && this.t - b.born > 7)); const A = this.air; if (A) { this.airT += dt; if (!A.gone && !this.touched && (this.trail.length < 1 || Math.hypot(A.x - this.trail[this.trail.length - 1][0], A.y - this.trail[this.trail.length - 1][1]) > 11)) this.trail.push([A.x, A.y]); if (this.touched && A.pig !== 'e' && A.pig !== 'c') this.trick = this.trick && this.airT < 0.1; if (A.pig === 'e' && this.touched && this.trick) { this.fuse = (this.fuse || 0) + dt; if (this.fuse > 0.9) { this.fuse = 0; this.useTrick(); } } else this.fuse = 0; }
        this.calm = mv < 14 ? this.calm + dt : 0;
        if (this.res) return; const left = this.wolves();
        if (!left) { this.over += dt; if (this.over > 0.8) { const spare = this.pigs.length + (this.cur ? 1 : 0); this.score += spare * 2000; const st = spare >= Math.max(1, PIGLV[this.lv].p.length - 2) ? 3 : spare >= 1 ? 2 : 1, s = this.sv(); this.best = Math.max(this.best, this.score); this.res = { win: 1, st, spare }; this.resT = 0; s.s[this.lv] = Math.max(s.s[this.lv] || 0, st); QG.save(KEY, s); try { JING('win', this); } catch (_) {} } return; }
        if (A && (A.gone || !W.B.includes(A) || this.airT > 5.5 || (this.airT > 0.9 && this.calm > 0.35))) { W.B = W.B.filter(b => { if (b.pig) this.puff(b.x, b.y, 8, ['#fff', '#ffdbe2']); return !b.pig; }); this.air = null; if (!W.sleep && this.calm > 0.35) W.sleep = true; if (this.pigs.length) this.nextPig(); else this.cur = null; }
        if (!this.air && !this.cur) { this.over += dt; if (this.over > 1.2 && (this.calm > 0.3 || this.over > 4)) { this.finish(); this.res = { win: 0 }; this.resT = 0; } } else this.over = 0;
      },
      scene() {
        const W = this.W, H = this.H, o = bg = document.createElement('canvas'); o.width = W; o.height = H; const x = o.getContext('2d'), sky = hand ? ['#7fd0f7', '#e9f8d8'] : [AX.solid(sk.bg[0], '#7fd0f7'), AX.lt(AX.solid(sk.bg[1], '#e9f8d8'), 0.25)], gr = hand ? '#7cc04b' : AX.mix(AX.solid(sk.pal[1], '#7cc04b'), '#6aa84f', 0.45), gy = this.gy + this.oy, r = mulberry(4);
        const g = x.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
        const sun = x.createRadialGradient(W * 0.2, H * 0.2, 8, W * 0.2, H * 0.2, 120); sun.addColorStop(0, 'rgba(255,250,210,.95)'); sun.addColorStop(0.2, 'rgba(255,244,180,.5)'); sun.addColorStop(1, 'rgba(255,244,180,0)'); x.fillStyle = sun; x.fillRect(0, 0, W, H);
        x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 5; i++) { const cx = r() * W, cy = H * (0.1 + r() * 0.3), s = 0.6 + r() * 0.8; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(cx + (k - 2) * 17 * s, cy + (k % 2 ? -7 : 0) * s, 17 * s, 11 * s, 0, 0, TAU); x.fill(); } }
        [[0.36, 70, 0.55], [0.24, 48, 0.32], [0.12, 30, 0.14]].forEach(([hh, am, l], k) => { x.fillStyle = AX.mix(gr, sky[1], l); x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W + 8; i += 8) x.lineTo(i, gy - H * hh * 0.5 - Math.sin(i * 0.011 * (k + 1) + k * 2) * am * 0.5); x.lineTo(W, H); x.fill();
          x.fillStyle = AX.mix(AX.dk(gr, 0.3), sky[1], l); for (let i = 0; i < 9; i++) { const tx = r() * W, ty = gy - H * hh * 0.5 - Math.sin(tx * 0.011 * (k + 1) + k * 2) * am * 0.5 + 4, s = (0.5 + r() * 0.5) * (0.6 + k * 0.4); x.beginPath(); x.arc(tx, ty - 15 * s, 11 * s, 0, TAU); x.arc(tx - 8 * s, ty - 7 * s, 9 * s, 0, TAU); x.arc(tx + 8 * s, ty - 7 * s, 9 * s, 0, TAU); x.fill(); } });
        x.fillStyle = gr; x.fillRect(0, gy, W, H - gy); x.fillStyle = AX.lt(gr, 0.25); x.fillRect(0, gy, W, 4); x.fillStyle = AX.dk(gr, 0.18); for (let i = 0; i < 90; i++) { const a = r() * W, b = gy + 10 + r() * (H - gy); x.beginPath(); x.moveTo(a, b); x.lineTo(a + 2, b - 7); x.lineTo(a + 4, b); x.fill(); }
        x.strokeStyle = AX.dk(gr, 0.1); x.lineWidth = 1.4; for (let i = 0; i < W; i += 4) { x.beginPath(); x.moveTo(i, gy + 2); x.lineTo(i + r() * 4 - 2, gy - 3 - r() * 4); x.stroke(); }
      },
      out(c, s, x, y, z, col, al, lw) { c.font = F(z); c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = lw || Math.max(3, z * 0.22); c.strokeStyle = '#4a2434'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); },
      stars(c, x, y, n, z, t) { for (let i = 0; i < 3; i++) { const k = t == null ? 1 : clamp((t - 0.25 - i * 0.28) * 4, 0, 1), on = i < n, s = z * (on ? (k < 1 ? k * 1.4 : 1) : 1); c.save(); c.translate(x + (i - 1) * z * 1.15, y + (i === 1 ? -z * 0.12 : 0)); c.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, r = (j % 2 ? 0.24 : 0.54) * s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = z * 0.14; c.strokeStyle = '#4a2434'; c.stroke(); c.fillStyle = on && k > 0 ? '#ffd23f' : 'rgba(255,255,255,.35)'; c.fill(); c.restore(); } },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, S = this.S, t = this.t; if (!bg) this.scene(); c.drawImage(bg, -this.ox, -this.oy, this.W, this.H);
        if (this.scr === 'menu') {
          const n = (this.title || 'Pig Launch').toUpperCase().split(' '); n.forEach((q, i) => { c.save(); c.translate(w / 2, h * (0.13 + i * 0.105)); c.rotate(i % 2 ? 0.03 : -0.04); this.out(c, q, 0, 0, Math.min(60 * S, w * 1.3 / Math.max(4, q.length)), i % 2 ? '#ffffff' : '#ffd23f'); c.restore(); });
          'abcde'.split('').forEach((k, i) => { c.save(); c.translate(w / 2 + (i - 2) * 46 * S, h * 0.335 - Math.abs(Math.sin(t * 3 + i * 0.8)) * 12 * S); drawPig(c, k, 15 * S, Math.sin(t * 2 + i * 3) > 0.97); c.restore(); });
          const s = this.sv().s; for (let i = 0; i < PIGLV.length; i++) { const b = this.cell(i), op = this.open(i); QG.rr(c, b.x, b.y + 3 * S, b.w, b.h, 10 * S); c.fillStyle = 'rgba(74,36,52,.8)'; c.fill(); QG.rr(c, b.x, b.y, b.w, b.h, 10 * S); c.fillStyle = op ? (s[i] ? '#fff3d6' : '#ffd23f') : 'rgba(255,255,255,.45)'; c.fill(); QG.T(c, String(i + 1), b.x + b.w / 2, b.y + b.h * 0.42, F(b.w * 0.42), op ? '#4a2434' : 'rgba(74,36,52,.4)'); if (s[i]) this.stars(c, b.x + b.w / 2, b.y + b.h * 0.8, s[i], b.w * 0.24); }
          return;
        }
        const W = this.world; if (!W) return; c.save(); c.translate(0, this.gy); c.scale(S, S); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 5, rand(-1, 1) * this.shake * 5);
        c.fillStyle = 'rgba(255,255,255,.55)'; for (const p of this.trailOld) { c.beginPath(); c.arc(p[0], p[1], 1.6, 0, TAU); c.fill(); } c.fillStyle = '#fff'; this.trail.forEach((p, i) => { c.beginPath(); c.arc(p[0], p[1], i % 3 ? 1.9 : 3, 0, TAU); c.fill(); });
        this.pigs.slice(0, 5).forEach((k, i) => { c.save(); c.translate(38 - i * 21 + (i > 1 ? 4 : 0), -PIG[k].r * 0.95 - Math.max(0, Math.sin(t * 4 + i * 2)) * 2); drawPig(c, k, PIG[k].r * 0.92, Math.sin(t * 2 + i) > 0.97); c.restore(); });
        /* slingshot */ const d = this.drag, hp = this.cur ? Math.min(1, this.hop) : 1, pr = this.cur && PIG[this.cur], bx = SX + (d ? d.dx : 0), by = SY + (d ? Math.min(d.dy, 62) : 0); const arm = (x0, x1, y1, col) => { c.strokeStyle = '#4a2a17'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(SX, 2); c.lineTo(SX, -34); c.quadraticCurveTo(x0, -46, x1, y1); c.stroke(); c.strokeStyle = col; c.lineWidth = 8.5; c.stroke(); };
        arm(SX + 12, SX + 14, SY - 4, '#7a4726'); if (this.cur) { c.strokeStyle = '#3b1712'; c.lineWidth = 5; c.beginPath(); c.moveTo(SX + 14, SY - 1); c.lineTo(bx - (d ? 6 : 0), by + 3); c.stroke(); const x = SX - 24 + (bx - SX + 24) * hp, y = -10 + (by + 10) * hp - Math.sin(hp * Math.PI) * 60; c.save(); c.translate(x, y); if (d) c.rotate(Math.atan2(-d.dy, -d.dx) * 0.4); drawPig(c, this.cur, pr.r, false, d); c.restore(); }
        arm(SX - 12, SX - 14, SY - 2, '#96592f'); if (this.cur) { c.strokeStyle = '#5a241b'; c.lineWidth = 5; c.beginPath(); c.moveTo(SX - 14, SY); c.lineTo(bx - (d ? 7 : 0), by + 3); c.stroke(); }
        if (d && Math.hypot(d.dx, d.dy) > 14) { const vx = -d.dx * PW, vy = -Math.min(d.dy, 62) * PW; for (let i = 1; i < 13; i++) { const q = i * 0.055; c.globalAlpha = 0.95 - i * 0.065; c.fillStyle = '#fff'; c.beginPath(); c.arc(bx + vx * q, by + vy * q + G * q * q / 2, 3.4 - i * 0.16, 0, TAU); c.fill(); } c.globalAlpha = 1; }
        for (const b of W.B) { if (b.big) continue; c.save(); c.translate(b.x, b.y); c.rotate(b.a); if (b.mt) { const o = tex(c, b.mt, b.tw, b.th); c.drawImage(o, -b.tw / 2 - 1, -b.th / 2 - 1, o.sw, o.sh); const k = b.hp / (MAT[b.mt].hp * (0.6 + Math.sqrt(b.tw * b.th) / 45)); if (k < 0.7) { c.strokeStyle = 'rgba(40,15,8,.7)'; c.lineWidth = 1.1; c.beginPath(); const L = b.tw > b.th; for (let i = 0; i < (k < 0.35 ? 4 : 2); i++) { const q = (i * 0.37 + 0.2) % 1 - 0.5; if (L) { c.moveTo(q * b.tw, -b.th / 2); c.lineTo(q * b.tw + 3, 0); c.lineTo(q * b.tw - 2, b.th / 2); } else { c.moveTo(-b.tw / 2, q * b.th); c.lineTo(0, q * b.th + 3); c.lineTo(b.tw / 2, q * b.th - 2); } } c.stroke(); } }
          else if (b.wolf) { if (W.sleep) c.translate(0, -Math.max(0, Math.sin(t * 2.4 + b.id)) * 1.6); drawWolf(c, b, t); } else drawPig(c, b.pig, b.r, false, 1); if (b.hurtT > 0) { c.globalAlpha = 0.5; c.fillStyle = '#fff'; c.beginPath(); b.r ? c.arc(0, 0, b.r, 0, TAU) : c.rect(-b.tw / 2, -b.th / 2, b.tw, b.th); c.fill(); } c.restore(); }
        if (this.ring) { c.strokeStyle = '#fff'; c.lineWidth = 12 * (1 - this.ring.t / 0.4); c.beginPath(); c.arc(this.ring.x, this.ring.y, 20 + this.ring.t * 260, 0, TAU); c.stroke(); }
        for (const p of this.parts) { c.globalAlpha = 1 - p.t / p.L; c.fillStyle = p.c; if (p.k) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); c.restore(); } else { c.beginPath(); c.arc(p.x, p.y, p.s * (0.5 + p.t), 0, TAU); c.fill(); } } c.globalAlpha = 1;
        for (const f of this.floats) { c.globalAlpha = clamp(1.2 - f.age * 1.5, 0, 1); this.out(c, f.t, f.x, f.y - Math.max(0, f.age) * 34, 15, '#ffd23f'); } c.globalAlpha = 1; c.restore();
        const B = this.btns(); for (const k of ['menu', 'redo']) { const b = B[k]; QG.rr(c, b.x, b.y + 2, b.w, b.h, 11 * S); c.fillStyle = 'rgba(74,36,52,.7)'; c.fill(); QG.rr(c, b.x, b.y, b.w, b.h, 11 * S); c.fillStyle = '#fff3d6'; c.fill(); c.strokeStyle = '#4a2434'; c.lineWidth = 3 * S; c.lineCap = 'round'; const x = b.x + b.w / 2, y = b.y + b.h / 2, q = 8 * S; c.beginPath(); if (k === 'menu') { for (const o of [-1, 0, 1]) { c.moveTo(x - q, y + o * 6 * S); c.lineTo(x + q, y + o * 6 * S); } } else { c.arc(x, y, q, -0.4, Math.PI * 1.45); c.moveTo(x + q - 6 * S, y - 5 * S); c.lineTo(x + q, y - 3 * S); c.lineTo(x + q + 2 * S, y - 9 * S); } c.stroke(); }
        this.out(c, 'LEVEL ' + (this.lv + 1), w - 12 * S, 20 * S, 15 * S, '#fff', 'right'); this.out(c, this.score.toLocaleString('en-US'), w - 12 * S, 41 * S, 20 * S, '#ffd23f', 'right');
        const nm = this.cur || (this.air && this.air.pig); if (nm && !this.res && (hand || nm !== 'a')) { const P = PIG[nm]; this.out(c, (hand ? P.n + ': ' : '') + P.h, w / 2, h - 16 * S, 13 * S, this.air && this.trick ? (Math.sin(t * 14) > 0 ? '#ffd23f' : '#fff') : '#fff'); }
        if (this.res) { const R = this.res, k = clamp(this.resT * 4, 0, 1); c.fillStyle = 'rgba(40,16,30,' + 0.5 * k + ')'; c.fillRect(-this.ox, -this.oy, this.W, this.H); c.save(); c.translate(0, (1 - k) * -40); this.out(c, R.win ? (R.st === 3 ? 'HOME SWEET HOME!' : 'HOUSE BACK!') : 'THE WOLVES STAY', w / 2, h * 0.24, Math.min(34 * S, w / 11.6), R.win ? '#ffd23f' : '#fff'); if (R.win) this.stars(c, w / 2, h * 0.37, R.st, 66 * S, this.resT); this.out(c, this.score.toLocaleString('en-US'), w / 2, h * 0.48, 30 * S, '#fff');
          const [a, b] = this.ends(); for (const [q, l, f] of [[a, 'RETRY', '#fff3d6'], [b, R.win && this.lv < PIGLV.length - 1 ? 'NEXT' : 'LEVELS', '#ffd23f']]) { QG.rr(c, q.x, q.y + 4 * S, q.w, q.h, 14 * S); c.fillStyle = '#4a2434'; c.fill(); QG.rr(c, q.x, q.y, q.w, q.h, 14 * S); c.fillStyle = f; c.fill(); QG.T(c, l, q.x + q.w / 2, q.y + q.h / 2 + 1, F(19 * S), '#4a2434'); } c.restore(); }
      }
    }, MIX);
  }
