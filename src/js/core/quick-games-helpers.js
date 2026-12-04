  /* ===== Quick games (Nov 2026 batch): short games, each with its own look. Shared helpers in QG. ===== */
  const QG = {
    hit: (b, p) => !!b && p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h,
    load(k, d) { try { const v = JSON.parse(localStorage.getItem('gregsnap_' + k + '_v1')); return v == null ? d : v; } catch (_) { return d; } },
    save(k, v) { try { localStorage.setItem('gregsnap_' + k + '_v1', JSON.stringify(v)); } catch (_) {} },
    F: (s, f, wt) => (wt || 400) + ' ' + Math.max(6, Math.round(s)) + 'px ' + f,
    T(c, s, x, y, font, col, al, base) { c.font = font; c.fillStyle = col; c.textAlign = al || 'center'; c.textBaseline = base || 'middle'; c.fillText(s, x, y); },
    rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, Math.max(0, w), Math.max(0, h), Array.isArray(r) ? r.map(v => Math.max(0, v)) : Math.max(0, r)); else c.rect(x, y, w, h); },
    ad: (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; },
    nrm: a => ((a % TAU) + TAU) % TAU,
    /* a pill button: o = { fill, fg, font, r, line } */
    btn(c, b, label, o) { o = o || {}; QG.rr(c, b.x, b.y, b.w, b.h, o.r != null ? o.r : Math.min(14, b.h / 2)); c.fillStyle = o.fill || '#fff'; c.fill(); if (o.line) { c.lineWidth = o.lw || 2; c.strokeStyle = o.line; c.stroke(); } QG.T(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, o.font || QG.F(15, 'Figtree,sans-serif', 700), o.fg || '#111'); },
    /* end a run: save the best score */
    veil1(g, sub) { if (g.state === 'ready') veil(g.ctx, g.w, g.h, g.title, g.how); else if (g.state === 'dead') veil(g.ctx, g.w, g.h, g.msg || 'Game over.', sub); },
    over(g, key) { g.finish(); QG.save(key, g.best); },
    parts(arr, x, y, n, cols, sp, life) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(sp * 0.3, sp); arr.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.3, t: 0, life: life || rand(0.4, 0.8), c: pick(cols), s: rand(2, 5) }); } },
    stepParts(arr, dt, g) { for (const p of arr) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (g == null ? 900 : g) * dt; } for (let i = arr.length - 1; i >= 0; i--) if (arr[i].t > arr[i].life) arr.splice(i, 1); },
    drawParts(c, arr) { for (const p of arr) { c.globalAlpha = Math.max(0, 1 - p.t / p.life); c.fillStyle = p.c; c.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); } c.globalAlpha = 1; },
  };

