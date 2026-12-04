  function makeFour(sk, opt) {
    const NC = 7, NR = 6;
    const lines = []; for (let y = 0; y < NR; y++) for (let x = 0; x < NC; x++) [[1, 0], [0, 1], [1, 1], [1, -1]].forEach(d => { const ex = x + d[0] * 3, ey = y + d[1] * 3; if (ex >= 0 && ex < NC && ey >= 0 && ey < NR) lines.push([0, 1, 2, 3].map(i => [x + d[0] * i, y + d[1] * i])); });
    const winner = b => { for (const L of lines) { const v = b[L[0][1]][L[0][0]]; if (v && v === b[L[1][1]][L[1][0]] && v === b[L[2][1]][L[2][0]] && v === b[L[3][1]][L[3][0]]) return { p: v, L }; } return null; };
    const evalB = b => {
      let s = 0; for (let y = 0; y < NR; y++) if (b[y][3] === 2) s += 3; else if (b[y][3] === 1) s -= 3;
      for (const L of lines) { let a = 0, p = 0; L.forEach(q => { const v = b[q[1]][q[0]]; if (v === 2) a++; else if (v === 1) p++; }); if (a && p) continue; if (a === 3) s += 5; else if (a === 2) s += 2; if (p === 3) s -= 6; else if (p === 2) s -= 2; }
      return s;
    };
    const dropRow = (b, c) => { for (let y = NR - 1; y >= 0; y--) if (!b[y][c]) return y; return -1; };
    const search = (b, d, al, be, me) => {
      const w = winner(b); if (w) return w.p === 2 ? 1000 + d : -1000 - d; if (d === 0) return evalB(b);
      let any = false, best = me ? -1e9 : 1e9;
      for (const c of [3, 2, 4, 1, 5, 0, 6]) {
        const r = dropRow(b, c); if (r < 0) continue; any = true; b[r][c] = me ? 2 : 1; const v = search(b, d - 1, al, be, !me); b[r][c] = 0;
        if (me) { best = Math.max(best, v); al = Math.max(al, v); } else { best = Math.min(best, v); be = Math.min(be, v); } if (al >= be) break;
      }
      return any ? best : 0;
    };
    /* ---------- "Drop Four in the park": autumn park, oak board on a stone chess table (hand-made Drop Four only) ---------- */
    const PARK = !!(opt && opt.park);
    const PF = (s, wt) => (wt || 600) + ' ' + Math.round(s) + 'px "Playfair Display",Georgia,serif';
    const UI = (s, wt) => (wt || 600) + ' ' + Math.round(s) + 'px Figtree,system-ui,-apple-system,sans-serif';
    const ptx = (c, s, x, y, font, col, al) => { c.font = font; c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
    const prr = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
    const LEAF = ['#d2602a', '#e39b33', '#b8432b', '#e7c14a', '#9a6a2c'];
    function pTree(c, x, y, s, R) {
      c.fillStyle = '#5a3a24'; c.beginPath(); c.moveTo(x - s * 0.07, y); c.lineTo(x - s * 0.04, y - s * 0.55); c.lineTo(x + s * 0.04, y - s * 0.55); c.lineTo(x + s * 0.07, y); c.fill();
      for (let i = 0; i < 16; i++) { const a = R() * TAU, d = R() * s * 0.34; c.fillStyle = LEAF[(R() * LEAF.length) | 0]; c.globalAlpha = 0.85 + R() * 0.15; c.beginPath(); c.arc(x + Math.cos(a) * d * 1.2, y - s * 0.72 + Math.sin(a) * d * 0.8, s * (0.13 + R() * 0.1), 0, TAU); c.fill(); }
      c.globalAlpha = 1;
    }
    function disc(c, x, y, r, who, a) {
      const C = who === 1 ? ['#e2554a', '#b3302a', '#6e1712'] : ['#f6cd5e', '#d9a028', '#8a5f10'];
      c.save(); if (a != null) c.globalAlpha = a;
      const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, C[0]); g.addColorStop(0.75, C[1]); g.addColorStop(1, C[2]);
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = r * 0.1; c.beginPath(); c.arc(x, y, r * 0.66, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = r * 0.08; c.beginPath(); c.arc(x, y, r * 0.66, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
      c.restore();
    }
    /* computer difficulty: 0 easy, 1 normal (default), 2 hard (the old computer). Saved per phone. */
    const LVLS = ['EASY', 'NORMAL', 'HARD'], LKEY = 'gregsnap_four_v1';
    let LVL0 = 1; try { const v = JSON.parse(localStorage.getItem(LKEY) || 'null'); if (v && v.lvl >= 0 && v.lvl <= 2) LVL0 = v.lvl | 0; } catch (_) {}
    const lvlRect = (D, i) => ({ x: D.x + D.w * i / 3, y: D.y, w: D.w / 3, h: D.h });
    const parkArt = {
      geom(g) {
        let by = 132; const foot = 150, cs = Math.floor(Math.min((g.w - 48) / NC, (g.h - by - foot) / NR, 74));
        const extra = g.h - (by + cs * NR + foot); by += Math.max(0, Math.min(extra * 0.45, 60));
        g.cs = cs; g.bx = Math.floor((g.w - cs * NC) / 2); g.by = Math.round(by); g.pad = Math.round(cs * 0.24);
        g.tableY = g.by + cs * NR + g.pad + Math.round(cs * 0.42); g._pk = '';
      },
      bg(g) {
        const d = g.d || 1, w = g.w, h = g.h, key = w + 'x' + h + ':' + d + ':' + g.cs + ':' + g.by;
        if (g._pk === key && g._pkc) return g._pkc;
        const o = document.createElement('canvas'); o.width = Math.ceil(w * d); o.height = Math.ceil(h * d); const c = o.getContext('2d'); c.scale(d, d);
        const R = mulberry(4404), hz = Math.round(Math.min(h * 0.3, g.by + g.cs * 1.5));
        let gr = c.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, '#9fc6d9'); gr.addColorStop(0.65, '#f1dfba'); gr.addColorStop(1, '#f4cf95'); c.fillStyle = gr; c.fillRect(0, 0, w, hz + 2);
        gr = c.createRadialGradient(w * 0.8, hz * 0.62, 2, w * 0.8, hz * 0.62, Math.max(w, h) * 0.45); gr.addColorStop(0, 'rgba(255,244,214,.95)'); gr.addColorStop(1, 'rgba(255,244,214,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, hz);
        c.fillStyle = 'rgba(118,128,150,.28)'; for (let x = -4; x < w;) { const bw = 12 + R() * 24, bh = 14 + R() * hz * 0.4; c.fillRect(x, hz - bh, bw, bh); x += bw + 2 + R() * 4; }
        for (let x = -20; x < w + 20; x += 11) { c.fillStyle = LEAF[(R() * LEAF.length) | 0]; c.globalAlpha = 0.9; c.beginPath(); c.arc(x + R() * 8, hz - 2 + R() * 5, 10 + R() * 12, 0, TAU); c.fill(); } c.globalAlpha = 1;
        gr = c.createLinearGradient(0, hz, 0, h); gr.addColorStop(0, '#93ad5c'); gr.addColorStop(1, '#4a7536'); c.fillStyle = gr; c.fillRect(0, hz, w, h - hz);
        // gravel path curling to the front
        c.fillStyle = '#dccaa4'; c.beginPath(); c.moveTo(w * 0.44, hz); c.lineTo(w * 0.52, hz); c.quadraticCurveTo(w * 0.78, h * 0.62, w * 1.1, h); c.lineTo(-w * 0.1, h); c.quadraticCurveTo(w * 0.22, h * 0.62, w * 0.44, hz); c.fill();
        c.save(); c.clip(); for (let i = 0; i < w * h / 90; i++) { c.fillStyle = R() < 0.5 ? 'rgba(120,100,70,.25)' : 'rgba(255,255,255,.3)'; c.fillRect(R() * w, hz + R() * (h - hz), 1.4, 1.4); } c.restore();
        // trees, lamp post, bench
        pTree(c, w * 0.06, hz + h * 0.16, Math.min(w, h) * 0.42, R); pTree(c, w * 0.97, hz + h * 0.12, Math.min(w, h) * 0.36, R);
        const lx = w * 0.84, ly = hz + h * 0.2; c.fillStyle = '#20382b'; c.fillRect(lx - 2, ly - h * 0.2, 4, h * 0.2); c.fillRect(lx - 6, ly - 4, 12, 4); c.fillStyle = '#20382b'; prr(c, lx - 7, ly - h * 0.2 - 16, 14, 16, 3); c.fill(); c.fillStyle = 'rgba(255,230,160,.85)'; c.fillRect(lx - 4, ly - h * 0.2 - 13, 8, 10);
        const bx0 = w * 0.04, byy = hz + h * 0.1; c.fillStyle = '#6b4428'; for (let i = 0; i < 3; i++) c.fillRect(bx0, byy + i * 5, w * 0.2, 3); c.fillStyle = '#2b2b2b'; c.fillRect(bx0 + 3, byy + 12, 3, 12); c.fillRect(bx0 + w * 0.2 - 6, byy + 12, 3, 12); c.fillRect(bx0, byy + 12, w * 0.2, 3);
        // grass tufts + fallen leaves
        for (let i = 0; i < w * h / 700; i++) { const x = R() * w, y = hz + 6 + R() * (h - hz); c.strokeStyle = R() < 0.5 ? 'rgba(40,80,30,.35)' : 'rgba(180,210,120,.3)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - 0.5) * 4, y - 4 - R() * 4); c.stroke(); }
        for (let i = 0; i < w * h / 2600; i++) { const x = R() * w, y = hz + 8 + R() * (h - hz); c.fillStyle = LEAF[(R() * LEAF.length) | 0]; c.save(); c.translate(x, y); c.rotate(R() * TAU); c.beginPath(); c.ellipse(0, 0, 3.5, 1.8, 0, 0, TAU); c.fill(); c.restore(); }
        // stone chess table the board stands on
        const tw = g.cs * NC + g.pad * 2 + 46, tx = (w - tw) / 2, ty = g.tableY, td = Math.max(16, g.cs * 0.42);
        c.fillStyle = 'rgba(20,40,20,.28)'; c.beginPath(); c.ellipse(w / 2, Math.min(h - 6, ty + td + 70), tw * 0.42, 12, 0, 0, TAU); c.fill();
        gr = c.createLinearGradient(w / 2 - 24, 0, w / 2 + 24, 0); gr.addColorStop(0, '#7d786f'); gr.addColorStop(0.5, '#aaa498'); gr.addColorStop(1, '#6f6a62'); c.fillStyle = gr; c.fillRect(w / 2 - 22, ty + td, 44, Math.min(70, h - ty - td));
        c.fillStyle = '#8e897f'; prr(c, tx, ty + td - 2, tw, 9, 4); c.fill();
        gr = c.createLinearGradient(0, ty, 0, ty + td); gr.addColorStop(0, '#cfc9bc'); gr.addColorStop(1, '#b3ad9f'); c.fillStyle = gr; c.beginPath(); c.moveTo(tx + 10, ty); c.lineTo(tx + tw - 10, ty); c.lineTo(tx + tw, ty + td); c.lineTo(tx, ty + td); c.closePath(); c.fill();
        // the inlaid chessboard on the tabletop, peeking out in front of the board
        const ix0 = tx + tw * 0.18, ix1 = tx + tw * 0.82, n = 8;
        for (let r = 0; r < 2; r++) for (let q = 0; q < n; q++) { const t0 = (r + 1) / 3, t1 = (r + 2) / 3, y0 = ty + td * t0, y1 = ty + td * t1, sx = (t) => ix0 - (t) * 6, ex = (t) => ix1 + (t) * 6; const xa = sx(t0) + (ex(t0) - sx(t0)) * q / n, xb = sx(t0) + (ex(t0) - sx(t0)) * (q + 1) / n, xc = sx(t1) + (ex(t1) - sx(t1)) * (q + 1) / n, xd = sx(t1) + (ex(t1) - sx(t1)) * q / n; c.fillStyle = (r + q) % 2 ? 'rgba(60,55,50,.55)' : 'rgba(240,236,226,.6)'; c.beginPath(); c.moveTo(xa, y0); c.lineTo(xb, y0); c.lineTo(xc, y1); c.lineTo(xd, y1); c.closePath(); c.fill(); }
        // dappled light
        for (let i = 0; i < 14; i++) { const x = R() * w, y = hz + R() * (h - hz), r = 10 + R() * 26; gr = c.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, 'rgba(255,240,190,.16)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
        g._pk = key; g._pkc = o; g._frame = null; return o;
      },
      frame(g) {
        const d = g.d || 1, cs = g.cs, p = g.pad, W = cs * NC + p * 2, H = cs * NR + p * 2, key = cs + ':' + d;
        if (g._frame && g._frameK === key) return g._frame;
        const o = document.createElement('canvas'); o.width = Math.ceil((W + 8) * d); o.height = Math.ceil((H + cs * 0.5 + 8) * d); const c = o.getContext('2d'); c.scale(d, d); c.translate(4, 4);
        const R = mulberry(77), hr = cs * 0.4;
        // feet
        c.fillStyle = '#6e4423'; [[-2, 0], [W - 18, 0]].forEach(([x]) => { c.beginPath(); c.moveTo(x, H - 6); c.lineTo(x + 20, H - 6); c.lineTo(x + 26, H + cs * 0.42); c.lineTo(x - 6, H + cs * 0.42); c.closePath(); c.fill(); });
        // oak face with holes
        c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 4;
        const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#d39a5a'); gr.addColorStop(0.5, '#b97c3f'); gr.addColorStop(1, '#94602e'); c.fillStyle = gr;
        c.beginPath(); if (c.roundRect) c.roundRect(0, 0, W, H, cs * 0.22); else c.rect(0, 0, W, H);
        for (let y = 0; y < NR; y++) for (let x = 0; x < NC; x++) { const X = p + x * cs + cs / 2, Y = p + y * cs + cs / 2; c.moveTo(X + hr, Y); c.arc(X, Y, hr, 0, TAU, true); }
        c.fill('evenodd'); c.restore();
        // grain, clipped to the wood
        c.save(); c.beginPath(); if (c.roundRect) c.roundRect(0, 0, W, H, cs * 0.22); else c.rect(0, 0, W, H);
        for (let y = 0; y < NR; y++) for (let x = 0; x < NC; x++) { const X = p + x * cs + cs / 2, Y = p + y * cs + cs / 2; c.moveTo(X + hr, Y); c.arc(X, Y, hr, 0, TAU, true); }
        c.clip('evenodd'); c.strokeStyle = 'rgba(80,45,15,.18)'; c.lineWidth = 1;
        for (let i = 0; i < 26; i++) { const y0 = R() * H; c.beginPath(); for (let x = -4; x <= W + 4; x += 8) c.lineTo(x, y0 + Math.sin(x * 0.03 + i) * 3 + Math.sin(x * 0.11 + i * 2) * 1.2); c.stroke(); }
        c.restore();
        // bevelled hole rims
        for (let y = 0; y < NR; y++) for (let x = 0; x < NC; x++) {
          const X = p + x * cs + cs / 2, Y = p + y * cs + cs / 2;
          c.lineWidth = Math.max(1.5, cs * 0.05); c.strokeStyle = 'rgba(60,30,10,.55)'; c.beginPath(); c.arc(X, Y, hr, Math.PI * 0.9, Math.PI * 1.9); c.stroke();
          c.strokeStyle = 'rgba(255,225,180,.45)'; c.beginPath(); c.arc(X, Y, hr, Math.PI * -0.1, Math.PI * 0.9); c.stroke();
        }
        c.strokeStyle = 'rgba(255,230,190,.35)'; c.lineWidth = 1.5; c.beginPath(); if (c.roundRect) c.roundRect(1, 1, W - 2, H - 2, cs * 0.2); else c.rect(1, 1, W - 2, H - 2); c.stroke();
        g._frame = o; g._frameK = key; return o;
      },
      boxes(g) {
        if (g.net || (g.state !== 'ready' && g.state !== 'dead')) return null;
        const cw = Math.min(g.w - 32, 340), side = cw >= 290, bw = side ? (cw - 44) / 2 : cw - 32, bh = side ? Math.min(118, bw * 0.92) : 64;
        const bxH = side ? bh : bh * 2 + 10, ch = 128 + bxH + 14 + 34 + 20, cx = (g.w - cw) / 2, cy = Math.max(70, Math.min(g.h - ch - 16, g.by + g.cs * NR / 2 - ch / 2));
        const y0 = cy + 128;
        return { card: { x: cx, y: cy, w: cw, h: ch }, side, cpu: { x: cx + 16, y: y0, w: bw, h: bh }, friend: side ? { x: cx + 28 + bw, y: y0, w: bw, h: bh } : { x: cx + 16, y: y0 + bh + 10, w: bw, h: bh }, diff: { x: cx + 16, y: y0 + bxH + 14, w: cw - 32, h: 34 } };
      },
      icon(c, k, x, y, s, col) {
        c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(2, s * 0.08); c.lineJoin = 'round'; c.lineCap = 'round';
        if (k === 'cpu') { prr(c, x - s * 0.5, y - s * 0.38, s, s * 0.62, s * 0.08); c.stroke(); c.beginPath(); c.moveTo(x, y + s * 0.24); c.lineTo(x, y + s * 0.38); c.moveTo(x - s * 0.22, y + s * 0.4); c.lineTo(x + s * 0.22, y + s * 0.4); c.stroke(); c.beginPath(); c.arc(x - s * 0.16, y - s * 0.08, s * 0.07, 0, TAU); c.arc(x + s * 0.16, y - s * 0.08, s * 0.07, 0, TAU); c.fill(); }
        else { [[-0.2, 0.9], [0.2, 1]].forEach(([dx, k2]) => { c.beginPath(); c.arc(x + dx * s, y - s * 0.16, s * 0.14 * k2, 0, TAU); c.stroke(); c.beginPath(); c.arc(x + dx * s, y + s * 0.34, s * 0.26 * k2, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }); }
      },
      overlay(g, c) {
        const w = g.w, N = g.net;
        c.fillStyle = 'rgba(18,30,20,.42)'; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H);
        const B = parkArt.boxes(g), cw = Math.min(w - 32, 340), ch = B ? B.card.h : 170, cx = (w - cw) / 2, cy = B ? B.card.y : Math.max(70, g.by + g.cs * NR / 2 - ch / 2);
        c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = '#f7f1e3'; prr(c, cx, cy, cw, ch, 20); c.fill(); c.restore();
        c.strokeStyle = 'rgba(35,83,58,.25)'; c.lineWidth = 1; prr(c, cx + 6, cy + 6, cw - 12, ch - 12, 15); c.stroke();
        ptx(c, 'PARK  LEAGUE', w / 2, cy + 28, UI(10, 700), '#9c7a3c');
        const won = /win/i.test(g.msg || '') && !/computer|wins!$/i.test(g.msg || '') || g.msg === 'You win!';
        const title = g.state === 'ready' ? 'Drop Four' : (g.msg || 'Game over'); let s = 32; c.font = PF(s); while (s > 18 && c.measureText(title).width > cw - 40) { s -= 2; c.font = PF(s); }
        ptx(c, title, w / 2, cy + 62, PF(s), g.state === 'dead' && won ? '#23533a' : '#1f2b22');
        let sub = g.state === 'ready' ? 'Four in a row wins. Who goes first?' : N ? (N.why ? N.why + ' · ' : '') + (N.names[0] || '') + ' vs ' + (N.names[1] || '') : 'Wins ' + g.wins + '  ·  Score ' + g.score;
        if (g.state === 'ready' && g.why) sub = g.why;
        c.font = UI(13, 500); if (c.measureText(sub).width > cw - 36) { while (sub.length > 8 && c.measureText(sub + '…').width > cw - 36) sub = sub.slice(0, -1); sub += '…'; }
        ptx(c, sub, w / 2, cy + 94, UI(13, 500), g.state === 'ready' && g.why ? '#b3302a' : '#6b6a5f');
        if (!B) { ptx(c, g.dead < 0.6 ? '' : N && N.role === 'host' ? 'Tap for a rematch' : 'Waiting for the host…', w / 2, cy + 134, UI(15, 700), '#23533a'); return; }
        const inL = NET.s && NET.s.kind === 'four';
        [['cpu', B.cpu, '#23533a', 'Play', 'Computer'], ['friend', B.friend, '#9c3b2b', inL ? 'Lobby ' + NET.s.code : 'Play', inL ? 'With friends' : 'A Friend']].forEach(([k, b, col, l1, l2]) => {
          c.save(); c.shadowColor = 'rgba(0,0,0,.22)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = col; prr(c, b.x, b.y, b.w, b.h, 14); c.fill(); c.restore();
          c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; prr(c, b.x + 4, b.y + 4, b.w - 8, b.h - 8, 11); c.stroke();
          if (B.side) { parkArt.icon(c, k, b.x + b.w / 2, b.y + b.h * 0.36, Math.min(34, b.h * 0.3), '#f7f1e3'); ptx(c, l1.toUpperCase(), b.x + b.w / 2, b.y + b.h * 0.68, UI(10, 700), 'rgba(247,241,227,.7)'); ptx(c, l2, b.x + b.w / 2, b.y + b.h * 0.84, PF(Math.min(18, b.w / 7.5)), '#f7f1e3'); }
          else { parkArt.icon(c, k, b.x + 34, b.y + b.h / 2, 30, '#f7f1e3'); ptx(c, l1.toUpperCase(), b.x + 66, b.y + b.h * 0.36, UI(10, 700), 'rgba(247,241,227,.7)', 'left'); ptx(c, l2, b.x + 66, b.y + b.h * 0.64, PF(18), '#f7f1e3', 'left'); }
        });
        { const D = B.diff; c.fillStyle = 'rgba(35,83,58,.1)'; prr(c, D.x, D.y, D.w, D.h, D.h / 2); c.fill();
          LVLS.forEach((nm, i) => { const r = lvlRect(D, i), on = g.lvl === i; if (on) { c.fillStyle = '#23533a'; prr(c, r.x + 3, r.y + 3, r.w - 6, r.h - 6, (r.h - 6) / 2); c.fill(); } ptx(c, nm, r.x + r.w / 2, r.y + r.h / 2 + 0.5, UI(12, 700), on ? '#f7f1e3' : '#5d6b5f'); }); }
      },
      draw(g) {
        const c = g.ctx, w = g.w, h = g.h, cs = g.cs, bx = g.bx, by = g.by, N = g.net, mine = N && N.side >= 0 ? N.side + 1 : 1, t = performance.now() / 1000;
        c.drawImage(parkArt.bg(g), 0, 0, w, h);
        // the green park sign
        const sw = Math.min(w - 40, 250), sx = (w - sw) / 2;
        c.fillStyle = '#4a3220'; c.fillRect(sx + 18, 52, 5, 16); c.fillRect(sx + sw - 23, 52, 5, 16);
        c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = '#23533a'; prr(c, sx, 12, sw, 44, 8); c.fill(); c.restore();
        c.strokeStyle = '#f7f1e3'; c.lineWidth = 1.5; prr(c, sx + 4, 16, sw - 8, 36, 5); c.stroke();
        ptx(c, 'DROP FOUR', w / 2, 35, PF(22, 700), '#f7f1e3');
        // players
        const nm = k => !N ? (k === 1 ? 'You' : 'Computer') : N.side === k - 1 ? 'You' : String(N.names[k - 1] || '?').slice(0, 12);
        const pw = Math.min(150, (w - 40) / 2);
        [1, 2].forEach(k => {
          const x = w / 2 + (k === 1 ? -pw - 4 : 4), y = 80, on = g.turn === k && !g.over && g.state === 'run';
          c.fillStyle = on ? 'rgba(247,241,227,.95)' : 'rgba(247,241,227,.55)'; prr(c, x, y, pw, 32, 16); c.fill();
          if (on) { c.strokeStyle = k === 1 ? '#b3302a' : '#d9a028'; c.lineWidth = 2; prr(c, x + 1, y + 1, pw - 2, 30, 15); c.stroke(); }
          disc(c, x + 17, y + 16, 9, k); ptx(c, nm(k), x + 32, y + 16.5, UI(13, on ? 700 : 600), '#1f2b22', 'left');
        });
        // hover disc + falling disc + discs: all behind the oak frame
        const yourTurn = N ? g.turn === mine && N.side >= 0 && !g.over : g.turn === 1 && !g.over;
        if (yourTurn && !g.anim && g.state === 'run') disc(c, bx + g.hover * cs + cs / 2, by - cs * 0.62, cs * 0.36, mine, 0.9);
        { const bk = c.createLinearGradient(0, by, 0, by + cs * NR); bk.addColorStop(0, '#3e2915'); bk.addColorStop(1, '#24160a'); c.fillStyle = bk; prr(c, bx - g.pad + 2, by - g.pad + 2, cs * NC + g.pad * 2 - 4, cs * NR + g.pad * 2 - 4, cs * 0.2); c.fill(); }
        for (let y = 0; y < NR; y++) for (let x = 0; x < NC; x++) { const v = g.b[y][x]; if (v) disc(c, bx + x * cs + cs / 2, by + y * cs + cs / 2, cs * 0.41, v); }
        if (g.anim) disc(c, bx + g.anim.c * cs + cs / 2, by + g.anim.y * cs + cs / 2, cs * 0.41, g.anim.who);
        c.drawImage(parkArt.frame(g), bx - g.pad - 4, by - g.pad - 4, (cs * NC + g.pad * 2 + 8), (cs * NR + g.pad * 2 + cs * 0.5 + 8));
        if (g.win) { const pu = 0.5 + 0.5 * Math.sin(t * 8); g.win.forEach(q => { c.beginPath(); c.arc(bx + q[0] * cs + cs / 2, by + q[1] * cs + cs / 2, cs * 0.44, 0, TAU); c.lineWidth = 3 + pu * 2.5; c.strokeStyle = '#fff8e6'; c.stroke(); }); }
        // status under the table
        const st = N ? (g.over ? '' : g.turnName()) : g.state !== 'run' ? '' : yourTurn ? 'Your move' : g.over ? '' : 'Thinking…';
        if (st) { const sy = Math.min(h - 18, g.tableY + Math.max(16, cs * 0.42) + 26); c.font = UI(14, 700); const tw = c.measureText(st).width + 28; c.fillStyle = 'rgba(31,43,34,.72)'; prr(c, w / 2 - tw / 2, sy - 14, tw, 28, 14); c.fill(); ptx(c, st, w / 2, sy, UI(14, 700), '#f7f1e3'); }
        // pigeons on the path
        [[0.3, 0], [0.7, 1.7]].forEach(([fx, ph]) => { const px = w * fx, py = h - 22, bob = Math.max(0, Math.sin(t * 3 + ph)) * 4; if (py < g.tableY + 50) return; c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(px, py + 7, 10, 3, 0, 0, TAU); c.fill(); c.fillStyle = '#8b909a'; c.beginPath(); c.ellipse(px, py, 10, 6, -0.15, 0, TAU); c.fill(); c.fillStyle = '#6b707a'; c.beginPath(); c.ellipse(px - 3, py - 1, 6, 3.5, -0.2, 0, TAU); c.fill(); c.fillStyle = '#5d6b6a'; c.beginPath(); c.arc(px + 8, py - 5 + bob, 4, 0, TAU); c.fill(); c.fillStyle = '#e0a040'; c.fillRect(px + 11, py - 5 + bob, 3, 1.5); });
        // falling leaves
        (g.leaves || []).forEach(L => { c.save(); c.translate(L.x, L.y); c.rotate(L.a); c.fillStyle = L.c; c.beginPath(); c.ellipse(0, 0, L.s, L.s * 0.5, 0, 0, TAU); c.fill(); c.restore(); });
        drawFloats(c, g); flashFx(c, g);
        if (g.state !== 'run') parkArt.overlay(g, c);
      },
      leaves(g, dt) {
        if (!g.leaves) g.leaves = [];
        if (g.leaves.length < 7 && Math.random() < dt * 1.2) g.leaves.push({ x: Math.random() * g.w, y: -10, vx: 10 + Math.random() * 20, vy: 22 + Math.random() * 20, a: Math.random() * 6, va: (Math.random() - 0.5) * 3, s: 3 + Math.random() * 2.5, c: LEAF[(Math.random() * LEAF.length) | 0], ph: Math.random() * 6 });
        g.leaves.forEach(L => { L.ph += dt; L.x += (L.vx + Math.sin(L.ph * 2) * 18) * dt; L.y += L.vy * dt; L.a += L.va * dt; });
        g.leaves = g.leaves.filter(L => L.y < g.h + 10 && L.x < g.w + 20);
      },
    };
    return Object.assign({
      sk, hold: true, title: 'Drop Four', noVeil: PARK, fsAspect: PARK ? 0.62 : undefined, how: 'Tap a column. Get four in a row before the computer does.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], b: [], turn: 1, anim: null, wait: 0, win: null, hover: 3, wins: 0, keep: false, over: false, lvl: LVL0,
      /* the EASY / NORMAL / HARD pills, only on the start and game-over screens vs the computer */
      diffBox() {
        if (this.net || (this.state !== 'ready' && this.state !== 'dead')) return null;
        if (PARK) { const b = parkArt.boxes(this); return b ? b.diff : null; }
        if (this.mp) { const f = this.fbtn(); return { x: f.x, y: f.y + f.h + 12, w: f.w, h: 32 }; }
        const bw = Math.min(240, this.w - 60); return { x: this.w / 2 - bw / 2, y: Math.min(this.h - 44, this.h / 2 + 76), w: bw, h: 32 };
      },
      diffTap(p) {
        const D = this.diffBox(); if (!D || p[0] < D.x || p[0] > D.x + D.w || p[1] < D.y - 4 || p[1] > D.y + D.h + 4) return false;
        const i = clamp(Math.floor((p[0] - D.x) / (D.w / 3)), 0, 2); if (i !== this.lvl) { this.lvl = i; sfx(520 + i * 120, 0.05, 0.05, 'triangle'); try { localStorage.setItem(LKEY, JSON.stringify({ lvl: i })); } catch (_) {} } return true;
      },
      drawDiff(c) {
        const D = this.diffBox(); if (!D || PARK) return; const sk = SK;
        box(c, D.x, D.y, D.w, D.h, { fill: sk.panel, r: Math.min(sk.r, 16), soft: 0 });
        LVLS.forEach((nm, i) => { const r = lvlRect(D, i), on = this.lvl === i; if (on) box(c, r.x + 3, r.y + 3, r.w - 6, r.h - 6, { fill: sk.pal[0], r: Math.min(sk.r, 12), soft: 0 }); txt(c, nm, r.x + r.w / 2, r.y + r.h / 2 + 4, 11, on ? (lum(sk.pal[0]) > 0.55 ? '#111' : '#fff') : sk.dim, 'center', MONO); });
      },
      whyY() { const D = this.diffBox(); return D ? D.y + D.h + 20 : null; },
      geom() { if (PARK) { parkArt.geom(this); return; } this.cs = Math.floor(Math.min((this.w - 26) / NC, (this.h - 200) / NR)); this.bx = Math.floor((this.w - this.cs * NC) / 2); this.by = 104; },
      layout() { this.geom(); },
      reset() { this.geom(); this.b = []; for (let y = 0; y < NR; y++) this.b.push(new Array(NC).fill(0)); this.turn = 1; this.anim = null; this.wait = 0; this.win = null; this.over = false; this.floats = []; if (!this.keep) this.score = 0; this.keep = false; this.state = 'ready'; },
      enter() { if (this.net) return; this.reset(); },
      play(c, who) {
        const r = dropRow(this.b, c); if (r < 0) return false; this.anim = { c, r, y: -1, v: 0, who }; return true;
      },
      land() {
        const a = this.anim; this.b[a.r][a.c] = a.who; this.anim = null; sfx(180, 0.07, 0.06, 'triangle'); buzz(8);
        const w = winner(this.b);
        if (w && this.net) { this.win = w.L; this.over = true; this.mpWin = w.p - 1; this.wait = 0.9; sfx(w.p - 1 === this.net.side ? 740 : 140, 0.35, 0.06, w.p - 1 === this.net.side ? 'sine' : 'sawtooth'); return; }
        if (!w && this.net && this.b[0].every(v => v)) { this.over = true; this.mpWin = -1; this.wait = 0.5; return; }
        if (w) { this.win = w.L; this.over = true; if (w.p === 1) { this.wins++; this.score += 100; this.best = Math.max(this.best, this.score); this.keep = true; this.msg = 'You win!'; sfx(740, 0.4, 0.07); } else { this.msg = 'Computer wins.'; this.flash = 0.3; sfx(140, 0.3, 0.06, 'sawtooth'); } this.wait = 0.9; return; }
        if (this.b[0].every(v => v)) { this.over = true; this.msg = 'Draw.'; this.keep = true; this.wait = 0.5; return; }
        this.turn = a.who === 1 ? 2 : 1; if (this.turn === 2) this.wait = 0.45;
      },
      cpu() {
        /* hard = the old computer (looks 5 moves ahead). normal looks 2 ahead (takes wins, blocks most threats, falls for traps).
           easy only looks at its own move, plays a random column a third of the time and sometimes misses your four. */
        const L = this.lvl, open = [3, 2, 4, 1, 5, 0, 6].filter(c => dropRow(this.b, c) >= 0);
        if (!open.length) return;
        if (L === 0 && Math.random() < 0.33) { this.play(pick(open), 2); return; }
        const depth = L === 2 ? 4 : L === 1 ? (Math.random() < 0.25 ? 0 : 1) : 0, noise = L === 2 ? 1.5 : L === 1 ? 6 : 9;
        let best = -1e9, cs = [];
        for (const c of open) { const r = dropRow(this.b, c); this.b[r][c] = 2; const v = search(this.b, depth, -1e9, 1e9, false) + rand(-noise, noise); this.b[r][c] = 0; if (v > best) { best = v; cs = [c]; } }
        this.play(cs.length ? cs[0] : open[0], 2);
      },
      colAt(p) { return clamp(Math.floor((p[0] - this.bx) / this.cs), 0, NC - 1); },
      bind(cv) {
        cv.addEventListener('pointermove', e => { this.hover = this.colAt(ptrPos(cv, e)); });
        cv.addEventListener('pointerdown', e => { if (!this.net && (this.state === 'ready' || this.state === 'dead') && this.diffTap(ptrPos(cv, e))) return;
          if (this.mp && this.mpTap(cv, e)) return;
          if (PARK && !this.net && (this.state === 'ready' || this.state === 'dead')) { const p = ptrPos(cv, e), b = parkArt.boxes(this); if (b && p[0] >= b.cpu.x && p[0] <= b.cpu.x + b.cpu.w && p[1] >= b.cpu.y && p[1] <= b.cpu.y + b.cpu.h && (this.state === 'ready' || this.dead > 0.6)) this.kick(); return; }
          if (!this.net && this.kick()) return; const p = ptrPos(cv, e); this.hover = this.colAt(p); if (this.net) { this.mpLocal({ c: this.hover }); return; } if (this.state === 'run' && this.turn === 1 && !this.anim && !this.over) this.play(this.hover, 1); });
      },
      key(e) {
        if (this.state !== 'run' || e.type !== 'keydown') return false;
        if (e.code === 'ArrowLeft') this.hover = Math.max(0, this.hover - 1); else if (e.code === 'ArrowRight') this.hover = Math.min(NC - 1, this.hover + 1); else if (e.code === 'Space' || e.code === 'ArrowDown') { if (this.net) this.mpLocal({ c: this.hover }); else if (this.turn === 1 && !this.anim && !this.over) this.play(this.hover, 1); } else return false;
        return true;
      },
      tick(dt) {
        if (PARK) parkArt.leaves(this, dt);
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.anim) { const a = this.anim; a.v += 2600 * dt / this.cs; a.y += a.v * dt; if (a.y >= a.r) { a.y = a.r; this.land(); } return; }
        if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { if (this.over && this.net) this.mpOver(this.mpWin, this.mpWin < 0 ? 'Draw.' : ''); else if (this.net) {} else if (this.over) { if (this.msg === 'You win!' || this.msg === 'Draw.') { this.state = 'dead'; this.dead = 0; } else { const m = this.msg; this.finish(); this.msg = m; } } else if (this.turn === 2) this.cpu(); } }
      },
      mpTurnSide() { return (this.anim ? (this.anim.who === 1 ? 2 : 1) : this.turn) - 1; },
      mpDo(m, side) {
        if (this.over || !m) return false; const col = m.c | 0; if (col < 0 || col >= NC) return false;
        if (this.anim) { if (this.anim.who === side + 1) return false; this.anim.y = this.anim.r; this.land(); if (this.over) return false; }
        if (this.turn !== side + 1) return false;
        return this.play(col, side + 1);
      },
      draw() {
        if (PARK) { parkArt.draw(this); return; }
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs, bx = this.bx, by = this.by, N = this.net, mine = N && N.side >= 0 ? N.side + 1 : 1;
        drawBg(c, w, this.h);
        txt(c, 'DROP FOUR', w / 2, 30, 24, sk.fg, 'center'); txt(c, N ? 'ONLINE  ·  LOBBY ' + (NET.s ? NET.s.code : '-') : LVLS[this.lvl] + '    WINS ' + this.wins + '    SCORE ' + this.score, w / 2, 56, 12, sk.dim, 'center', MONO);
        const yourTurn = N ? this.turn === mine && N.side >= 0 && !this.over : this.turn === 1 && !this.over;
        const nm = k => !N ? (k === 1 ? 'you' : 'computer') : N.side === k - 1 ? 'you' : String(N.names[k - 1] || '?').slice(0, 12);
        dot(c, w / 2 - 80, 82, 8, sk.pal[0], { lw: sk.lw ? 1.5 : 0 }); txt(c, nm(1), w / 2 - 66, 82, 12, this.turn === 1 && !this.over ? sk.fg : sk.dim, 'left', MONO); dot(c, w / 2 + 14, 82, 8, sk.pal[1], { lw: sk.lw ? 1.5 : 0 }); txt(c, nm(2), w / 2 + 28, 82, 12, this.turn === 2 && !this.over ? sk.fg : sk.dim, 'left', MONO);
        if (yourTurn && !this.anim && this.state === 'run') { const hx = bx + this.hover * cs + cs / 2; c.globalAlpha = 0.55; dot(c, hx, by - cs * 0.5, cs * 0.38, sk.pal[mine - 1], { lw: 0 }); c.globalAlpha = 1; }
        const pcs = [null, sk.pal[0], sk.pal[1]];
        if (this.anim) dot(c, bx + this.anim.c * cs + cs / 2, by + this.anim.y * cs + cs / 2, cs * 0.38, pcs[this.anim.who], { lw: sk.lw ? 1.5 : 0 });
        box(c, bx - 6, by - 6, cs * NC + 12, cs * NR + 12, { fill: sk.panel, r: Math.min(sk.r + 4, 16) });
        for (let y = 0; y < NR; y++) for (let x = 0; x < NC; x++) {
          const v = this.b[y][x], X = bx + x * cs + cs / 2, Y = by + y * cs + cs / 2;
          if (v) dot(c, X, Y, cs * 0.38, pcs[v], { lw: sk.lw ? 1.5 : 0 }); else { c.globalAlpha = 0.22; dot(c, X, Y, cs * 0.38, sk.pfg, { lw: 0 }); c.globalAlpha = 1; }
        }
        if (this.win) { const pu = 0.5 + 0.5 * Math.sin(performance.now() / 120); this.win.forEach(q => { c.beginPath(); c.arc(bx + q[0] * cs + cs / 2, by + q[1] * cs + cs / 2, cs * 0.44, 0, TAU); c.lineWidth = 3 + pu * 2; c.strokeStyle = sk.fg; c.stroke(); }); }
        txt(c, N ? (this.over ? '' : this.turnName()) : yourTurn ? 'Your move' : this.over ? '' : 'Thinking...', w / 2, by + cs * NR + 34, 14, sk.dim, 'center', MONO);
        drawFloats(c, this); flashFx(c, this); if (N) this.mpVeil(); else endVeil(this); if (this.mp) this.drawFbtn(c); this.drawDiff(c);
      }
    }, MIX, opt && opt.mp ? turnMP('four', 'Drop Four') : {}, opt && opt.mp && !PARK ? { cbtn() { const bw = Math.min(220, this.w - 60), bh = 44; return { x: this.w / 2 - bw / 2, y: Math.min(this.h - bh * 2 - 30 - 48, this.h / 2 + 80), w: bw, h: bh }; } } : {}, PARK ? { fbtn() { const b = parkArt.boxes(this); return b ? b.friend : { x: -1e4, y: -1e4, w: 0, h: 0 }; }, cbtn() { const b = parkArt.boxes(this); return b ? b.cpu : { x: -1e4, y: -1e4, w: 0, h: 0 }; }, drawFbtn() {}, mpVeil() {} } : {});
  }

