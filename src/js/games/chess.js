  /* ===== Chess: one game, six arenas (Walnut Club, Doodle, Pixel Dungeon, Haunted Hollow, Frostbite Village, Neon Grid), Stockfish ===== */
  // Stockfish 11 (GPL, source: github.com/nmrugg/stockfish.js) runs in a web worker from /stockfish/.
  // If it can't load (opened from file://, offline, old browser) the built-in engine below plays instead.
  const SFISH = (() => {
    let w = null, state = 'off', q = [], cur = null, loadTo = 0;
    const fail = () => {
      state = 'dead'; clearTimeout(loadTo);
      const all = (cur ? [cur] : []).concat(q); cur = null; q = [];
      all.forEach(r => { clearTimeout(r.timer); clearTimeout(r.timer2); if (!r.dead) try { r.cb(null, null, []); } catch (_) {} });
      try { if (w) w.terminate(); } catch (_) {} w = null;
    };
    const pump = () => {
      while (state === 'ready' && !cur && q.length) {
        const r = q.shift(); if (r.dead) continue; cur = r; r.info = null; r.lines = [];
        w.postMessage('setoption name Skill Level value 20'); w.postMessage('setoption name MultiPV value ' + (r.multipv || 1)); w.postMessage('position fen ' + r.fen);
        w.postMessage('go ' + (r.depth ? 'depth ' + r.depth + ' ' : '') + 'movetime ' + r.ms);
        r.timer = setTimeout(() => { try { w.postMessage('stop'); } catch (_) {} r.timer2 = setTimeout(() => { if (cur === r) fail(); }, 4000); }, r.ms + 3000);
      }
    };
    const init = () => {
      if (state !== 'off') return;
      if (!/^https?:$/.test(location.protocol) || typeof Worker === 'undefined' || typeof WebAssembly === 'undefined') { state = 'dead'; return; }
      state = 'loading';
      try { w = new Worker('stockfish/stockfish.js'); } catch (_) { state = 'dead'; return; }
      loadTo = setTimeout(() => { if (state === 'loading') fail(); }, 25000);
      w.onmessage = e => {
        const l = String(e.data);
        if (l === 'readyok' && state === 'loading') { clearTimeout(loadTo); state = 'ready'; pump(); return; }
        if (!cur) return;
        if (l.indexOf('info') === 0 && l.indexOf(' score ') > 0) { const m = l.match(/score (cp|mate) (-?\d+)/), k = +((l.match(/ multipv (\d+)/) || [0, 1])[1]), pv = l.match(/ pv (\S+)/); if (m && pv && !/ (upper|lower)bound/.test(l)) { const ln = { t: m[1], v: +m[2], u: pv[1] }; cur.lines[k - 1] = ln; if (k === 1) cur.info = ln; } }
        else if (l.indexOf('bestmove') === 0) { const r = cur; cur = null; clearTimeout(r.timer); clearTimeout(r.timer2); if (!r.dead) try { r.cb(l.split(' ')[1], r.info, r.lines.filter(Boolean)); } catch (err) { console.error(err); } pump(); }
      };
      w.onerror = () => fail();
      w.postMessage('uci'); w.postMessage('setoption name Hash value 16'); w.postMessage('isready');
    };
    return {
      init, get state() { return state; },
      // o: { ms, depth, multipv }. cb(bestmove, mainLine, allLines) — each line is { u: first move, t: 'cp'|'mate', v } from the side to move
      ask(fen, o, cb) { init(); if (state === 'dead') { cb(null, null, []); return null; } const r = Object.assign({ fen, cb, ms: 1000 }, o); q.push(r); pump(); return r; },
      cancel(r) { if (!r) return; r.dead = true; if (cur === r) try { w.postMessage('stop'); } catch (_) {} }
    };
  })();

  function makeChess(sk) {
    const SAVE_K = 'gregsnap_chess_v2', ARENA_K = 'gregsnap_chess_arena';
    const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
    const other = c => c === 'w' ? 'b' : 'w';
    /* ---------- rules ---------- */
    const start = () => {
      const b = []; for (let r = 0; r < 8; r++) b.push(new Array(8).fill(null));
      const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']; for (let c = 0; c < 8; c++) { b[0][c] = 'b' + back[c]; b[1][c] = 'bP'; b[6][c] = 'wP'; b[7][c] = 'w' + back[c]; }
      return { b, turn: 'w', cr: { wK: 1, wQ: 1, bK: 1, bQ: 1 }, ep: null };
    };
    const inb = (y, x) => y >= 0 && y < 8 && x >= 0 && x < 8;
    const KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
    const attacked = (pos, r, c, by) => {
      const b = pos.b;
      const pr = by === 'w' ? r + 1 : r - 1; for (const dc of [-1, 1]) if (inb(pr, c + dc) && b[pr][c + dc] === by + 'P') return true;
      for (const d of KN) { const y = r + d[0], x = c + d[1]; if (inb(y, x) && b[y][x] === by + 'N') return true; }
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dy && !dx) continue; const y = r + dy, x = c + dx; if (inb(y, x) && b[y][x] === by + 'K') return true; }
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        let y = r + d[0], x = c + d[1]; const diag = d[0] && d[1];
        while (inb(y, x)) { const p = b[y][x]; if (p) { if (p[0] === by && (p[1] === 'Q' || (diag ? p[1] === 'B' : p[1] === 'R'))) return true; break; } y += d[0]; x += d[1]; }
      }
      return false;
    };
    const findK = (pos, col) => { for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (pos.b[r][c] === col + 'K') return [r, c]; return null; };
    const inCheck = (pos, col) => { const k = findK(pos, col); return k ? attacked(pos, k[0], k[1], other(col)) : false; };
    const pseudo = (pos, col, capsOnly) => {
      const b = pos.b, out = [], add = (r, c, y, x, extra) => { const m = { fr: r, fc: c, tr: y, tc: x }; if (extra) Object.assign(m, extra); out.push(m); };
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const p = b[r][c]; if (!p || p[0] !== col) continue; const t = p[1];
        if (t === 'P') {
          const dir = col === 'w' ? -1 : 1, st = col === 'w' ? 6 : 1, pr = col === 'w' ? 0 : 7, y = r + dir;
          if (!capsOnly && inb(y, c) && !b[y][c]) { add(r, c, y, c, y === pr ? { promo: 'Q' } : null); if (r === st && !b[y + dir][c]) add(r, c, y + dir, c); }
          for (const dc of [-1, 1]) { const x = c + dc; if (!inb(y, x)) continue; if (b[y][x] && b[y][x][0] !== col) add(r, c, y, x, y === pr ? { promo: 'Q' } : null); else if (pos.ep && pos.ep[0] === y && pos.ep[1] === x) add(r, c, y, x, { ep: true }); }
        } else if (t === 'N') { for (const d of KN) { const y = r + d[0], x = c + d[1]; if (inb(y, x) && (!b[y][x] || b[y][x][0] !== col) && (!capsOnly || b[y][x])) add(r, c, y, x); } }
        else if (t === 'K') {
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dy && !dx) continue; const y = r + dy, x = c + dx; if (inb(y, x) && (!b[y][x] || b[y][x][0] !== col) && (!capsOnly || b[y][x])) add(r, c, y, x); }
          if (!capsOnly) { const hr = col === 'w' ? 7 : 0, en = other(col);
            if (r === hr && c === 4 && !attacked(pos, hr, 4, en)) {
              if (pos.cr[col + 'K'] && !b[hr][5] && !b[hr][6] && b[hr][7] === col + 'R' && !attacked(pos, hr, 5, en)) add(r, c, hr, 6, { castle: 'K' });
              if (pos.cr[col + 'Q'] && !b[hr][3] && !b[hr][2] && !b[hr][1] && b[hr][0] === col + 'R' && !attacked(pos, hr, 3, en)) add(r, c, hr, 2, { castle: 'Q' });
            } }
        } else {
          const dirs = t === 'R' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : t === 'B' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
          for (const d of dirs) { let y = r + d[0], x = c + d[1]; while (inb(y, x)) { if (b[y][x]) { if (b[y][x][0] !== col) add(r, c, y, x); break; } if (!capsOnly) add(r, c, y, x); y += d[0]; x += d[1]; } }
        }
      }
      return out;
    };
    const make = (pos, m) => {
      const b = pos.b, p = b[m.fr][m.fc], cap = b[m.tr][m.tc], u = { p, cap, cr: Object.assign({}, pos.cr), ep: pos.ep, epcap: null };
      b[m.tr][m.tc] = m.promo ? p[0] + m.promo : p; b[m.fr][m.fc] = null;
      if (m.ep) { u.epcap = b[m.fr][m.tc]; b[m.fr][m.tc] = null; }
      if (m.castle === 'K') { b[m.tr][5] = b[m.tr][7]; b[m.tr][7] = null; } else if (m.castle === 'Q') { b[m.tr][3] = b[m.tr][0]; b[m.tr][0] = null; }
      if (p[1] === 'K') { pos.cr[p[0] + 'K'] = 0; pos.cr[p[0] + 'Q'] = 0; }
      const sq = (r, c) => { if (r === 7 && c === 0) pos.cr.wQ = 0; if (r === 7 && c === 7) pos.cr.wK = 0; if (r === 0 && c === 0) pos.cr.bQ = 0; if (r === 0 && c === 7) pos.cr.bK = 0; };
      sq(m.fr, m.fc); sq(m.tr, m.tc);
      pos.ep = p[1] === 'P' && Math.abs(m.tr - m.fr) === 2 ? [(m.fr + m.tr) / 2, m.fc] : null; pos.turn = other(pos.turn); return u;
    };
    const unmake = (pos, m, u) => {
      const b = pos.b; b[m.fr][m.fc] = u.p; b[m.tr][m.tc] = u.cap;
      if (m.ep) b[m.fr][m.tc] = u.epcap;
      if (m.castle === 'K') { b[m.tr][7] = b[m.tr][5]; b[m.tr][5] = null; } else if (m.castle === 'Q') { b[m.tr][0] = b[m.tr][3]; b[m.tr][3] = null; }
      pos.cr = u.cr; pos.ep = u.ep; pos.turn = other(pos.turn);
    };
    const legal = (pos, col) => { const out = []; pseudo(pos, col).forEach(m => { const u = make(pos, m); if (!inCheck(pos, col)) out.push(m); unmake(pos, m, u); }); return out; };
    // FEN for Stockfish, and back from its "e7e5" style answers
    const fenOf = (pos, ply) => {
      let s = '';
      for (let r = 0; r < 8; r++) { let e = 0; for (let c = 0; c < 8; c++) { const p = pos.b[r][c]; if (!p) { e++; continue; } if (e) { s += e; e = 0; } s += p[0] === 'w' ? p[1] : p[1].toLowerCase(); } if (e) s += e; if (r < 7) s += '/'; }
      const cr = (pos.cr.wK ? 'K' : '') + (pos.cr.wQ ? 'Q' : '') + (pos.cr.bK ? 'k' : '') + (pos.cr.bQ ? 'q' : '');
      return s + ' ' + pos.turn + ' ' + (cr || '-') + ' ' + (pos.ep ? 'abcdefgh'[pos.ep[1]] + (8 - pos.ep[0]) : '-') + ' 0 ' + (1 + (ply >> 1));
    };
    const keyOf = pos => fenOf(pos, 0).split(' ').slice(0, 4).join(' ');
    const fromUci = (pos, s) => {
      if (!s || s.length < 4) return null;
      const fc = s.charCodeAt(0) - 97, fr = 8 - +s[1], tc = s.charCodeAt(2) - 97, tr = 8 - +s[3];
      const m = legal(pos, pos.turn).find(m => m.fr === fr && m.fc === fc && m.tr === tr && m.tc === tc);
      if (!m) return null; return s[4] ? Object.assign({}, m, { promo: s[4].toUpperCase() }) : m;
    };
    const bareKings = pos => { const left = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = pos.b[r][c]; if (p && p[1] !== 'K') left.push(p[1]); } return !left.length || (left.length === 1 && (left[0] === 'N' || left[0] === 'B')); };
    /* ---------- built-in fallback engine ---------- */
    const PST = (t, r, c, col) => {
      const rr = col === 'w' ? r : 7 - r, cd = Math.abs(3.5 - c) + Math.abs(3.5 - rr);
      if (t === 'P') return (6 - rr) * 6 + (c > 1 && c < 6 ? 4 : 0) + (rr === 3 || rr === 4 ? 6 : 0); if (t === 'N') return 28 - cd * 7; if (t === 'B') return 14 - cd * 3; if (t === 'R') return rr === 1 ? 10 : 0; if (t === 'Q') return 6 - cd; if (t === 'K') return rr >= 6 ? 12 : -rr * 4; return 0;
    };
    const evalW = pos => { let s = 0; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = pos.b[r][c]; if (!p) continue; const v = VAL[p[1]] + PST(p[1], r, c, p[0]); s += p[0] === 'w' ? v : -v; } return s; };
    const order = (pos, ms) => ms.map(m => { const t = pos.b[m.tr][m.tc]; return [m, (t ? 10 * VAL[t[1]] - VAL[pos.b[m.fr][m.fc][1]] : 0) + (m.promo ? 800 : 0)]; }).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const quiesce = (pos, alpha, beta, col, d) => {
      const sp = evalW(pos) * (col === 'w' ? 1 : -1); if (d <= 0) return sp; if (sp >= beta) return sp; if (sp > alpha) alpha = sp;
      for (const m of order(pos, pseudo(pos, col, true))) { const u = make(pos, m); if (inCheck(pos, col)) { unmake(pos, m, u); continue; } const s = -quiesce(pos, -beta, -alpha, other(col), d - 1); unmake(pos, m, u); if (s >= beta) return s; if (s > alpha) alpha = s; }
      return alpha;
    };
    const nega = (pos, depth, alpha, beta, col, ply) => {
      if (depth <= 0) return quiesce(pos, alpha, beta, col, 3);
      const ms = order(pos, legal(pos, col)); if (!ms.length) return inCheck(pos, col) ? -100000 + ply : 0;
      let best = -1e9; for (const m of ms) { const u = make(pos, m); const s = -nega(pos, depth - 1, -beta, -alpha, other(col), ply + 1); unmake(pos, m, u); if (s > best) best = s; if (s > alpha) alpha = s; if (alpha >= beta) break; }
      return best;
    };
    const pickMove = (pos, col, depth) => {
      const ms = order(pos, legal(pos, col)); let best = null, bs = -1e9;
      for (const m of ms) { const u = make(pos, m); const s = -nega(pos, depth - 1, -1e9, 1e9, other(col), 1) + rand(0, 8); unmake(pos, m, u); if (s > bs) { bs = s; best = m; } }
      return best;
    };
    // levels: Stockfish skill + think time, and what the built-in engine does if Stockfish is unavailable
    // Bot strength is an Elo slider (like chess.com bots). Every move still comes from Stockfish:
    // it searches to a depth that grows with Elo and reports its top N moves (MultiPV); the bot then picks
    // among them, favouring better moves more strongly the higher the Elo. At MAX it just plays Stockfish's best move.
    const ELO_MIN = 250, ELO_MAX = 3200, ELO_K = 'gregsnap_chess_elo';
    const curveAt = (e, pts) => { if (e <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (e <= pts[i][0]) { const a = pts[i - 1], b = pts[i], k = (e - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * k; } return pts[pts.length - 1][1]; };
    const eloPlan = e => e >= ELO_MAX ? { ms: 1500, multipv: 1, best: true } : {
      depth: Math.round(curveAt(e, [[250, 1], [800, 2], [1200, 4], [1600, 6], [2000, 8], [2400, 11], [2800, 14], [3150, 18]])),
      multipv: Math.round(curveAt(e, [[250, 12], [1200, 8], [2000, 5], [2600, 3], [3150, 2]])),
      ms: Math.round(curveAt(e, [[250, 300], [1600, 600], [3150, 1200]])),
      temp: curveAt(e, [[250, 380], [600, 240], [1000, 140], [1400, 85], [1800, 45], [2200, 18], [2600, 8], [3150, 2]]),
      slip: curveAt(e, [[250, 0.33], [800, 0.14], [1200, 0.06], [1600, 0.02], [2000, 0]])
    };
    const lineCp = l => l.t === 'mate' ? (l.v > 0 ? 1 : -1) * (20000 - Math.abs(l.v) * 100) : l.v;
    const choose = (lines, plan) => {
      if (!lines.length) return null; if (plan.best || lines.length === 1) return lines[0].u;
      if (Math.random() < plan.slip) return pick(lines.slice(1)).u; // the occasional human-style miss
      const top = lineCp(lines[0]), wts = lines.map(l => Math.exp(Math.max(-30, (lineCp(l) - top) / plan.temp))), tot = wts.reduce((a, b) => a + b, 0);
      let x = Math.random() * tot; for (let i = 0; i < lines.length; i++) { x -= wts[i]; if (x <= 0) return lines[i].u; } return lines[0].u;
    };
    const eloTier = e => e >= ELO_MAX ? 'max stockfish' : e < 600 ? 'beginner' : e < 1000 ? 'novice' : e < 1400 ? 'intermediate' : e < 1800 ? 'club player' : e < 2200 ? 'expert' : e < 2600 ? 'master' : 'grandmaster';

    /* ---------- drawing helpers ---------- */
    const curve = (c, pts, closed) => {
      const n = pts.length; c.beginPath();
      if (!closed) c.moveTo(pts[0][0], pts[0][1]); else c.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
      if (closed) { for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.closePath(); }
      else { for (let i = 1; i < n - 1; i++) { const p = pts[i], q = pts[i + 1]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.lineTo(pts[n - 1][0], pts[n - 1][1]); }
    };
    const jit = (pts, R, a) => pts.map(p => [p[0] + (R() - 0.5) * a, p[1] + (R() - 0.5) * a]);
    const poly = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
    const pline = (c, R, x0, y0, x1, y1, wob, passes) => {
      const len = Math.hypot(x1 - x0, y1 - y0), seg = Math.max(2, Math.round(len / 18)), nx = -(y1 - y0) / (len || 1), ny = (x1 - x0) / (len || 1);
      for (let p = 0; p < (passes || 2); p++) {
        c.beginPath(); const o0 = (R() - 0.5) * wob * 1.5, o1 = (R() - 0.5) * wob * 1.5;
        for (let i = 0; i <= seg; i++) { const t = i / seg, w = (R() - 0.5) * wob + o0 * (1 - t) + o1 * t, x = x0 + (x1 - x0) * t + nx * w, y = y0 + (y1 - y0) * t + ny * w; if (!i) c.moveTo(x - (x1 - x0) / (len || 1) * R() * 3, y - (y1 - y0) / (len || 1) * R() * 3); else c.lineTo(x, y); }
        c.stroke();
      }
    };
    const wbox = (c, R, x, y, w, h, wob) => { pline(c, R, x, y, x + w, y, wob, 1); pline(c, R, x + w, y, x + w, y + h, wob, 1); pline(c, R, x + w, y + h, x, y + h, wob, 1); pline(c, R, x, y + h, x, y, wob, 1); };
    const hatch = (c, R, x, y, w, h, col, gap, ang, lw) => {
      c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
      const L = w + h, ca = Math.cos(ang), sa = Math.sin(ang);
      for (let i = -L; i < L; i += gap * (0.75 + R() * 0.5)) {
        const cx = x + w / 2 + ca * i, cy = y + h / 2 + sa * i; c.beginPath();
        c.moveTo(cx - sa * L + (R() - .5) * 2, cy + ca * L); c.lineTo(cx + sa * L, cy - ca * L + (R() - .5) * 2); c.stroke();
      }
      c.restore();
    };
    const say = (c, s, x, y, font, col, align, rot) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.font = font; c.textAlign = align || 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
    const fit = (c, s, font, maxW) => { c.font = font; return c.measureText(s).width <= maxW; };
    const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const star = (c, x, y, r, n) => { c.beginPath(); for (let i = 0; i < (n || 5) * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / (n || 5), q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };

    /* ---------- classic Staunton-ish silhouettes (unit space, base at y=0.4) ---------- */
    function classic(c, t, fill, line, lw, hi) {
      c.lineWidth = lw; c.lineJoin = 'round'; c.fillStyle = fill; c.strokeStyle = line;
      const st = () => { c.fill(); if (lw) c.stroke(); };
      const base = () => { c.beginPath(); c.moveTo(-0.34, 0.4); c.lineTo(-0.3, 0.3); c.lineTo(0.3, 0.3); c.lineTo(0.34, 0.4); c.closePath(); st(); };
      const ball = (bx, by, br) => { c.beginPath(); c.arc(bx, by, br, 0, TAU); st(); };
      if (t === 'P') { c.beginPath(); c.moveTo(-0.26, 0.3); c.quadraticCurveTo(-0.2, -0.02, -0.07, -0.08); c.lineTo(0.07, -0.08); c.quadraticCurveTo(0.2, -0.02, 0.26, 0.3); c.closePath(); st(); ball(0, -0.2, 0.15); base(); }
      else if (t === 'R') { c.beginPath(); c.moveTo(-0.22, 0.3); c.lineTo(-0.17, -0.18); c.lineTo(-0.27, -0.18); c.lineTo(-0.27, -0.38); c.lineTo(-0.14, -0.38); c.lineTo(-0.14, -0.3); c.lineTo(-0.05, -0.3); c.lineTo(-0.05, -0.38); c.lineTo(0.05, -0.38); c.lineTo(0.05, -0.3); c.lineTo(0.14, -0.3); c.lineTo(0.14, -0.38); c.lineTo(0.27, -0.38); c.lineTo(0.27, -0.18); c.lineTo(0.17, -0.18); c.lineTo(0.22, 0.3); c.closePath(); st(); base(); }
      else if (t === 'N') { c.beginPath(); c.moveTo(-0.28, 0.3); c.quadraticCurveTo(-0.22, -0.05, -0.02, -0.14); c.lineTo(-0.3, -0.12); c.lineTo(-0.22, -0.3); c.lineTo(-0.1, -0.36); c.lineTo(-0.02, -0.46); c.lineTo(0.06, -0.36); c.quadraticCurveTo(0.3, -0.28, 0.3, 0.08); c.lineTo(0.26, 0.3); c.closePath(); st(); if (line) { c.fillStyle = line; c.beginPath(); c.arc(0.0, -0.22, 0.04, 0, TAU); c.fill(); c.fillStyle = fill; } base(); }
      else if (t === 'B') { c.beginPath(); c.moveTo(-0.25, 0.3); c.quadraticCurveTo(-0.28, 0.02, -0.12, -0.12); c.lineTo(0.12, -0.12); c.quadraticCurveTo(0.28, 0.02, 0.25, 0.3); c.closePath(); st(); c.beginPath(); c.ellipse(0, -0.24, 0.14, 0.2, 0, 0, TAU); st(); ball(0, -0.47, 0.06); if (lw) { c.beginPath(); c.moveTo(-0.05, -0.28); c.lineTo(0.05, -0.2); c.stroke(); } base(); }
      else if (t === 'Q') { c.beginPath(); c.moveTo(-0.27, 0.3); c.lineTo(-0.36, -0.28); c.lineTo(-0.17, -0.08); c.lineTo(-0.09, -0.36); c.lineTo(0, -0.1); c.lineTo(0.09, -0.36); c.lineTo(0.17, -0.08); c.lineTo(0.36, -0.28); c.lineTo(0.27, 0.3); c.closePath(); st(); [[-0.36, -0.3], [-0.09, -0.38], [0.09, -0.38], [0.36, -0.3]].forEach(q => ball(q[0], q[1], 0.05)); ball(0, -0.4, 0.05); base(); }
      else if (t === 'K') { c.beginPath(); c.moveTo(-0.26, 0.3); c.quadraticCurveTo(-0.34, -0.1, -0.2, -0.2); c.lineTo(0.2, -0.2); c.quadraticCurveTo(0.34, -0.1, 0.26, 0.3); c.closePath(); st(); c.beginPath(); c.rect(-0.04, -0.5, 0.08, 0.32); st(); c.beginPath(); c.rect(-0.14, -0.42, 0.28, 0.08); st(); base(); }
      if (hi) { c.fillStyle = hi; c.beginPath(); c.ellipse(-0.1, 0.1, 0.04, 0.12, 0, 0, TAU); c.fill(); }
    }
    // where the face/eyes go on each classic piece (spooky + frost faces)
    const EYE = { P: -0.21, R: -0.06, N: -0.24, B: -0.24, Q: 0.04, K: 0.0 };

    /* ---------- pixel-art sprites made from the silhouettes ---------- */
    // rasterise a piece at N px, then shade it like hand-made pixel art: dark outline, light left edge, shaded right edge
    function pixelPiece(S, N, t, pal, opt) {
      const m = document.createElement('canvas'); m.width = m.height = N; const x = m.getContext('2d');
      x.translate(N / 2, N * 0.5); x.scale(N / 1.25, N / 1.25); classic(x, t, '#ffffff', '#ffffff', 0.05, null);
      const id = x.getImageData(0, 0, N, N).data, M = (i, j) => i >= 0 && j >= 0 && i < N && j < N && id[(j * N + i) * 4 + 3] > 120;
      const o = document.createElement('canvas'); o.width = o.height = N; const y = o.getContext('2d'), img = y.createImageData(N, N), D = img.data;
      const put = (i, j, col, a) => { const k = (j * N + i) * 4, v = hexRgb(col); D[k] = v[0]; D[k + 1] = v[1]; D[k + 2] = v[2]; D[k + 3] = a == null ? 255 : a; };
      const base = Math.round(N * 0.5 + 0.38 * N / 1.25);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        if (!M(i, j)) { if (j > base && j <= base + 2 && (M(i, base) || M(i - 1, base) || M(i + 1, base) || M(i - 2, base) || M(i + 2, base))) put(i, j, '#000000', 70); continue; }
        let col;
        if (!M(i - 1, j) || !M(i + 1, j) || !M(i, j - 1) || !M(i, j + 1)) col = pal.o;
        else if (opt && opt.snow && !M(i, j - 2)) col = '#ffffff';
        else if (!M(i - 2, j)) col = pal.h;
        else if (!M(i + 2, j) || !M(i, j + 2)) col = pal.d;
        else col = pal.b;
        put(i, j, col);
      }
      if (opt && opt.trim) { const tj = Math.round(N * 0.5 + 0.27 * N / 1.25); for (let i = 0; i < N; i++) if (M(i, tj) && M(i - 1, tj) && M(i + 1, tj)) put(i, tj, opt.trim); }
      if (opt && opt.eyes) { const ej = Math.round(N * 0.5 + (EYE[t] + 0.02) * N / 1.25), ci = Math.round(N / 2); [-2, 1].forEach(dx => { if (M(ci + dx, ej)) put(ci + dx, ej, opt.eyes); }); }
      y.putImageData(img, 0, 0);
      const big = document.createElement('canvas'); big.width = big.height = S; const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(o, 0, 0, S, S);
      return big;
    }

    /* ================= ARENAS ================= */
    const SKBASE = {
      pat: 'none', patc: 'rgba(0,0,0,.08)', lw: 0, hard: 0, soft: 0, r: 8, glow: 0, sketch: false, dark: true, fw: 700, fs: 1, mw: 500, ms: 1,
      veil: 'rgba(0,0,0,.6)', vfg: '#ffffff', tsize: 26, tfw: 700, tls: '0', tcase: 'none', frame: '', good: '#7fd36b', bad: '#ff5a5a'
    };
    // the board frame + front edge + squares + coordinates, shared by most arenas
    function stdBoard(c, g, o, R) {
      const P = (U, V) => g.proj(U, V), f = o.fw || 0.4;
      const a = P(-f, -f), b = P(8 + f, -f), d = P(8 + f, 8 + f), e = P(-f, 8 + f);
      if (o.depth) { c.fillStyle = o.side; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(d[0], d[1]); c.lineTo(d[0], d[1] + o.depth); c.lineTo(e[0], e[1] + o.depth); c.closePath(); c.fill(); if (o.sideLine) { c.strokeStyle = o.sideLine; c.lineWidth = 1; c.stroke(); } }
      c.fillStyle = o.frame; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.fill();
      if (o.frameFx) o.frameFx(c, a, b, d, e);
      for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) {
        g.quad(c, r, q, 0); c.fillStyle = (r + q) % 2 ? o.dark : o.light; c.fill();
        if (o.sqFx) { c.save(); g.quad(c, r, q, 0); c.clip(); o.sqFx(c, r, q, (r + q) % 2, R); c.restore(); }
      }
      if (o.grid) { c.strokeStyle = o.grid; c.lineWidth = o.gridW || 1; for (let i = 0; i <= 8; i++) { let p0 = P(0, i), p1 = P(8, i); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); p0 = P(i, 0); p1 = P(i, 8); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); } }
      if (o.labels && g._lowres) { g._labs = o; } else if (o.labels) stdLabels(c, g, o);
    }
    function stdLabels(c, g, o) {
      const P = (U, V) => g.proj(U, V), f = o.fw || 0.4;
      for (let i = 0; i < 8; i++) {
        const rk = P(-f / 2, i + 0.5), fl = P(i + 0.5, 8 + f / 2), sz = Math.max(7, Math.min(o.lsize || 11, g.u * 0.3));
        const j = g.flip ? 7 - i : i;
        say(c, String(8 - j), rk[0], rk[1] + sz * 0.38 * rk[2], o.lfont(sz * rk[2]), o.labels, 'center');
        say(c, 'abcdefgh'[j], fl[0], fl[1] + sz * 0.38, o.lfont(sz), o.labels, 'center');
      }
    }
    // generic UI used unless an arena draws its own
    function stdHeader(c, g, A) {
      const w = g.w, ai = g.ai;
      say(c, A.name, w / 2, 36, A.font(fit(c, A.name, A.font(A.tsize || 26), w - 120) ? (A.tsize || 26) : (A.tsize || 26) * 0.75), A.ink, 'center');
      say(c, 'ARENA ' + (ai + 1) + ' / ' + ARENAS.length + '  ·  CHESS', w / 2, 56, A.ui(10), A.dim, 'center');
      [-1, 1].forEach(s => {
        const x = s < 0 ? 28 : w - 28, y = 36;
        c.fillStyle = A.btn || A.acc; c.globalAlpha = 0.9; rr(c, x - 18, y - 18, 36, 36, A.pixel ? 0 : 10); c.fill(); c.globalAlpha = 1;
        if (A.btnLine) { c.strokeStyle = A.btnLine; c.lineWidth = 2; c.stroke(); }
        c.fillStyle = A.btnFg || '#000'; c.beginPath(); c.moveTo(x + 7 * s, y); c.lineTo(x - 5 * s, y - 9); c.lineTo(x - 5 * s, y + 9); c.closePath(); c.fill();
      });
      say(c, 'SCORE ' + g.score + (g.best ? '   BEST ' + g.best : ''), 18, 82, A.ui(11), A.dim, 'left');
      const st = g.statusText(); say(c, st, w - 16, 82, A.ui(12), /CHECK/i.test(st) ? A.bad : A.ink, 'right');
    }
    function stdBtn(c, g, A, b, on) {
      c.fillStyle = on ? A.acc : (A.panel || 'rgba(255,255,255,.1)'); rr(c, b.x, b.y, b.w, b.h, A.pixel ? 0 : 8); c.fill();
      if (A.btnLine) { c.strokeStyle = on ? A.acc : A.btnLine; c.lineWidth = A.pixel ? 3 : 1.5; c.stroke(); }
      if (A.pixel && !on) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(b.x, b.y, b.w, 3); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(b.x, b.y + b.h - 3, b.w, 3); }
      let s = 11; while (s > 7 && !fit(c, b.t, A.ui(s), b.w - 8)) s -= 0.5;
      say(c, b.t, b.x + b.w / 2, b.y + b.h / 2 + s * 0.38, A.ui(s), on ? (A.onFg || '#000') : (A.pfg || A.ink), 'center');
    }
    function stdNote(c, g, A, lines) {
      const w = g.w, nw = Math.min(290, w - 36), nh = 172, x = w / 2 - nw / 2, y = (g.yt + g.yb) / 2 - nh / 2;
      c.fillStyle = A.veil || 'rgba(0,0,0,.45)'; c.fillRect(0, 0, w, g.h);
      c.fillStyle = A.noteBg || A.panel; rr(c, x, y, nw, nh, A.pixel ? 0 : 14); c.fill();
      c.strokeStyle = A.acc; c.lineWidth = A.pixel ? 4 : 2.5; c.stroke();
      lines.forEach((l, i) => { if (!l) return; let s = l.s; const f = i === 0 ? A.font : A.ui; while (s > 8 && !fit(c, l.t, f(s), nw - 22)) s -= 1; say(c, l.t, w / 2, y + l.y, f(s), l.c || A.ink, 'center'); });
    }

    /* ---- Arena 1: Walnut Club (classic flat board) ---- */
    const WALNUT = {
      id: 'walnut', name: 'Walnut Club', L: 0, ps: 1.22, pixel: 0,
      font: s => '900 ' + Math.round(s) + 'px "Playfair Display",Georgia,serif', ui: s => '700 ' + Math.round(s) + 'px "Courier Prime","Courier New",monospace', tsize: 28,
      ink: '#f4e4c8', dim: '#c9a77c', acc: '#e8c58a', good: '#a6dd84', bad: '#ff6b6b', panel: '#f0d9b5', pfg: '#2b1a10', btn: '#e8c58a', btnFg: '#2b1a10', onFg: '#1a0f08', noteBg: '#2b1a10', veil: 'rgba(26,15,8,.55)',
      hl: { last: 'rgba(255,220,60,.42)', sel: 'rgba(80,200,120,.55)', move: 'rgba(40,120,70,.7)', cap: 'rgba(220,50,50,.85)', check: '255,40,40', hint: 'rgba(40,160,255,.9)' },
      ev: ['#fbf8ec', '#2b231b'], pow: null, taunt: null,
      skin: { bg: ['#2b1a10', '#1a0f08'], pat: 'speck', patc: 'rgba(255,220,170,.06)', fg: '#f4e4c8', dim: '#7a5a3a', panel: '#f0d9b5', pfg: '#2b1a10', line: '#d9a864', pal: ['#d9a864', '#b58863', '#7a4e2d', '#e8c58a'], font: '"Playfair Display","Georgia",serif', fw: 900, mono: '"Courier Prime","Courier New",monospace', slide: '#2b1a10', sbgc: '#2b1a10', sfg: '#f4e4c8', sdim: '#d9bf99', stag: '#e8c58a', tsize: 28, tfw: 900, frame: 'border-radius:14px;box-shadow:0 0 0 3px #7a4e2d,0 0 0 5px #1a0f08,0 14px 28px rgba(0,0,0,.5)' },
      board(c, g, R) {
        const w = g.w, h = g.h, gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2414'); gr.addColorStop(1, '#1a0f08'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(255,220,170,.05)'; c.lineWidth = 1.2;
        for (let y = -20; y < h + 20; y += 7) { c.beginPath(); for (let x = 0; x <= w; x += 12) c.lineTo(x, y + Math.sin(x * 0.013 + y * 0.07) * 4 + Math.sin(x * 0.05 + y) * 1.2); c.stroke(); }
        const a = g.proj(-0.42, -0.42), d = g.proj(8.42, 8.42);
        c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(a[0] + 4, a[1] + 8, d[0] - a[0], d[1] - a[1]);
        stdBoard(c, g, { fw: 0.42, frame: '#5a361d', light: '#f0d9b5', dark: '#b58863', labels: '#e8c58a', lfont: s => '700 ' + Math.round(s) + 'px "Courier Prime",monospace', lsize: 11,
          frameFx: (c, a, b, d) => { c.strokeStyle = '#d9a864'; c.lineWidth = 2; c.strokeRect(a[0] + 3, a[1] + 3, d[0] - a[0] - 6, d[1] - a[1] - 6); c.fillStyle = '#e8c58a'; [[a[0] + 7, a[1] + 7], [d[0] - 7, a[1] + 7], [a[0] + 7, d[1] - 7], [d[0] - 7, d[1] - 7]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], 2.5, 0, TAU); c.fill(); }); } }, R);
        const t0 = g.proj(0, 0), t8 = g.proj(8, 8); c.strokeStyle = '#2b1a10'; c.lineWidth = 1.5; c.strokeRect(t0[0], t0[1], t8[0] - t0[0], t8[1] - t0[1]);
      },
      piece(c, t, team) { classic(c, t, team === 'w' ? '#fbf8ec' : '#2b231b', team === 'w' ? '#2a2118' : '#0d0a07', 0.055, team === 'w' ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.2)'); },
      say: { turn: 'Your move', think: 'Thinking...', chk: 'Check!', chkme: 'Check!', win: 'Checkmate. You win!', lose: 'Checkmate. Computer wins.', stale: 'Stalemate. Draw.', draw: 'Draw.', t1: 'You are white', t2: 'Tap a piece, then where it goes', tap: 'Tap to start', again: 'Tap for a new game' }
    };

    /* ---- Arena 2: Doodle (the notebook) ---- */
    const HAND = '"Caveat","Comic Neue","Comic Sans MS",cursive', INK = '#27234d', PENCIL = 'rgba(60,60,70,.55)';
    const hand = (c, s, x, y, size, col, align, rot) => say(c, s, x, y, '700 ' + Math.round(size) + 'px ' + HAND, col, align, rot);
    const DTEAM = { w: { body: '#6b7fe8', dark: '#4152b8', light: '#a9b6ff', acc: '#ff9ec7' }, b: { body: '#f28a3d', dark: '#c75a1a', light: '#ffc28c', acc: '#7fd36b' } };
    const DNAME = { P: 'blob', N: 'pony', B: 'wizard', R: 'tower', Q: 'spike queen', K: 'king' };
    const SHAPE = {
      P: [[-0.25, 0.36], [-0.28, 0.08], [-0.2, -0.14], [0, -0.22], [0.2, -0.14], [0.28, 0.08], [0.25, 0.36], [0.13, 0.31], [0, 0.37], [-0.13, 0.31]],
      R: [[-0.26, 0.38], [-0.26, -0.18], [-0.31, -0.36], [-0.17, -0.36], [-0.17, -0.27], [-0.06, -0.27], [-0.06, -0.38], [0.06, -0.38], [0.06, -0.27], [0.17, -0.27], [0.17, -0.36], [0.31, -0.36], [0.26, -0.18], [0.26, 0.38]],
      N: [[-0.22, 0.38], [-0.2, 0.06], [-0.25, -0.12], [-0.17, -0.3], [-0.1, -0.44], [-0.02, -0.33], [0.12, -0.29], [0.28, -0.12], [0.34, 0.02], [0.27, 0.1], [0.12, 0.07], [0.17, 0.38]],
      B: [[-0.24, 0.38], [-0.26, 0.12], [-0.17, -0.12], [-0.06, -0.3], [0.02, -0.46], [0.08, -0.3], [0.18, -0.12], [0.26, 0.12], [0.24, 0.38]],
      Q: [[-0.27, 0.36], [-0.3, 0.12], [-0.22, -0.08], [0, -0.14], [0.22, -0.08], [0.3, 0.12], [0.27, 0.36], [0, 0.4]],
      K: [[-0.28, 0.37], [-0.3, 0.1], [-0.24, -0.1], [0, -0.16], [0.24, -0.1], [0.3, 0.1], [0.28, 0.37], [0, 0.41]]
    };
    const FACE = { P: 0.04, R: -0.06, N: -0.16, B: 0.08, Q: 0.1, K: 0.1 };
    function doodlePiece(c, t, team, blink, seed) {
      const R = mulberry(seed), T = DTEAM[team], flip = team === 'b' ? -1 : 1;
      c.lineJoin = 'round'; c.lineCap = 'round';
      c.save(); c.beginPath(); c.ellipse(0.02, 0.44, 0.32, 0.07, 0, 0, TAU); c.clip(); hatch(c, R, -0.4, 0.34, 0.8, 0.2, 'rgba(70,70,80,.45)', 0.035, -0.7, 0.018); c.restore();
      c.fillStyle = T.dark; c.strokeStyle = INK; c.lineWidth = 0.035;
      [-0.12, 0.12].forEach(fx => { c.beginPath(); c.ellipse(fx, 0.4, 0.08, 0.05, 0, 0, TAU); c.fill(); c.stroke(); });
      c.save(); if (t === 'N') c.scale(flip, 1);
      const pts = t === 'R' ? jit(SHAPE.R, R, 0.025) : jit(SHAPE[t], R, 0.03);
      const body = () => (t === 'R' ? poly(c, pts) : curve(c, pts, true));
      body(); c.fillStyle = T.body; c.fill();
      c.save(); body(); c.clip();
      hatch(c, R, -0.5, -0.5, 1, 1, T.dark, 0.05, 0.9, 0.022);
      hatch(c, R, -0.5, -0.5, 0.45, 1, 'rgba(255,255,255,.28)', 0.06, 0.9, 0.03);
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-0.13, -0.02, 0.05, 0.14, 0.2, 0, TAU); c.fill();
      c.restore();
      if (t === 'R') { c.strokeStyle = 'rgba(39,35,77,.45)'; c.lineWidth = 0.022; [[-0.2, 0.2, -0.04, 0.2], [0.06, 0.12, 0.2, 0.12], [-0.12, 0.29, 0.04, 0.29]].forEach(l => { c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); }); }
      c.strokeStyle = INK; c.lineWidth = 0.045; body(); c.stroke();
      c.lineWidth = 0.02; c.globalAlpha = 0.6; const p2 = jit(pts, R, 0.03); if (t === 'R') poly(c, p2); else curve(c, p2, true); c.stroke(); c.globalAlpha = 1;
      if (t === 'R') {
        c.fillStyle = T.dark; c.beginPath(); c.moveTo(-0.07, 0.38); c.lineTo(-0.07, 0.24); c.quadraticCurveTo(0, 0.16, 0.07, 0.24); c.lineTo(0.07, 0.38); c.closePath(); c.fill(); c.lineWidth = 0.03; c.stroke();
        c.lineWidth = 0.03; c.beginPath(); c.moveTo(0, -0.38); c.lineTo(0, -0.56); c.stroke(); c.fillStyle = T.acc; c.beginPath(); c.moveTo(0, -0.56); c.lineTo(0.17 * flip, -0.5); c.lineTo(0, -0.45); c.closePath(); c.fill(); c.stroke();
      }
      if (t === 'N') {
        c.strokeStyle = T.acc; c.lineWidth = 0.06; c.beginPath(); c.moveTo(-0.11, -0.36); c.lineTo(-0.24, -0.26); c.lineTo(-0.16, -0.2); c.lineTo(-0.28, -0.1); c.lineTo(-0.19, -0.04); c.lineTo(-0.27, 0.06); c.stroke();
        c.strokeStyle = INK; c.lineWidth = 0.025; c.beginPath(); c.moveTo(-0.11, -0.36); c.lineTo(-0.24, -0.26); c.lineTo(-0.16, -0.2); c.lineTo(-0.28, -0.1); c.lineTo(-0.19, -0.04); c.lineTo(-0.27, 0.06); c.stroke();
        c.fillStyle = INK; c.beginPath(); c.arc(0.27, -0.02, 0.022, 0, TAU); c.fill();
      }
      if (t === 'B') {
        c.fillStyle = '#ffe066'; c.strokeStyle = INK; c.lineWidth = 0.018;
        [[0.13, 0.24, 0.05], [-0.15, 0.22, 0.04], [0.04, -0.16, 0.035]].forEach(s => { star(c, s[0], s[1], s[2]); c.fill(); c.stroke(); });
        c.fillStyle = T.acc; c.lineWidth = 0.03; c.beginPath(); c.arc(0.02, -0.47, 0.05, 0, TAU); c.fill(); c.stroke();
      }
      if (t === 'Q') {
        c.fillStyle = '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 0.03;
        [-0.22, -0.11, 0, 0.11, 0.22].forEach((x, i) => { const hh = i === 2 ? 0.36 : i % 2 ? 0.3 : 0.24; c.beginPath(); c.moveTo(x - 0.065, -0.1); c.lineTo(x + (R() - 0.5) * 0.03, -0.1 - hh); c.lineTo(x + 0.065, -0.1); c.closePath(); c.fill(); c.stroke(); c.fillStyle = T.acc; c.beginPath(); c.arc(x, -0.1 - hh, 0.03, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffd23f'; });
      }
      if (t === 'K') {
        c.fillStyle = '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 0.03;
        c.beginPath(); c.moveTo(-0.2, -0.12); c.lineTo(-0.22, -0.34); c.lineTo(-0.11, -0.24); c.lineTo(0, -0.38); c.lineTo(0.11, -0.24); c.lineTo(0.22, -0.34); c.lineTo(0.2, -0.12); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = T.acc; [[-0.1, -0.18], [0.1, -0.18]].forEach(gm => { c.beginPath(); c.arc(gm[0], gm[1], 0.03, 0, TAU); c.fill(); c.stroke(); });
        c.lineWidth = 0.045; c.beginPath(); c.moveTo(0, -0.38); c.lineTo(0, -0.54); c.moveTo(-0.07, -0.47); c.lineTo(0.07, -0.47); c.stroke();
        c.strokeStyle = INK; c.lineWidth = 0.035; c.beginPath(); c.moveTo(-0.11, 0.24); c.quadraticCurveTo(-0.05, 0.2, 0, 0.24); c.quadraticCurveTo(0.05, 0.2, 0.11, 0.24); c.stroke();
      }
      if (t === 'P') { c.strokeStyle = INK; c.lineWidth = 0.03; c.beginPath(); c.moveTo(0, -0.22); c.quadraticCurveTo(0.05 * flip, -0.32, 0.02 * flip, -0.36); c.stroke(); c.fillStyle = T.acc; c.beginPath(); c.arc(0.02 * flip, -0.37, 0.04, 0, TAU); c.fill(); c.stroke(); }
      const fy = FACE[t], ex = t === 'N' ? [0.08] : [-0.09, 0.09], er = t === 'P' ? 0.07 : 0.065;
      ex.forEach(x => {
        if (blink) { c.strokeStyle = INK; c.lineWidth = 0.03; c.beginPath(); c.arc(x, fy - 0.01, er * 0.8, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
        else {
          c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 0.025; c.beginPath(); c.ellipse(x, fy, er, er * 1.2, 0, 0, TAU); c.fill(); c.stroke();
          c.fillStyle = INK; c.beginPath(); c.arc(x + (t === 'N' ? 0.02 : 0.015 * flip), fy + 0.015, er * 0.52, 0, TAU); c.fill();
          c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + 0.02 - 0.012, fy - 0.01, er * 0.18, 0, TAU); c.fill();
        }
      });
      if (t !== 'K') { c.strokeStyle = INK; c.lineWidth = 0.028; const mx = t === 'N' ? 0.17 : 0; c.beginPath(); c.arc(mx, fy + 0.08, 0.05, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
      c.fillStyle = 'rgba(255,110,150,.55)'; (t === 'N' ? [0.19] : [-0.17, 0.17]).forEach(x => { c.beginPath(); c.ellipse(x, fy + 0.07, 0.045, 0.03, 0, 0, TAU); c.fill(); });
      if (t === 'Q') { c.strokeStyle = INK; c.lineWidth = 0.02; [-0.09, 0.09].forEach(x => { for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * 0.03, fy - 0.075); c.lineTo(x + i * 0.045, fy - 0.11); c.stroke(); } }); }
      c.restore();
    }
    const DOODLE = {
      id: 'doodle', name: 'Doodle', L: 0.2, ps: 1.68, pixel: 0, wobble: true, files: 8.62,
      font: s => '700 ' + Math.round(s) + 'px ' + HAND, ui: s => '700 ' + Math.round(s * 1.5) + 'px ' + HAND,
      ink: INK, dim: PENCIL, acc: '#e2362b', good: '#2b9a4a', bad: '#e2362b',
      hl: { last: 'rgba(255,230,60,.45)', sel: 'rgba(120,220,255,.55)', move: 'rgba(39,35,77,.5)', cap: 'rgba(226,54,43,.85)', check: '226,54,43', hint: 'rgba(30,140,255,.85)' },
      ev: ['#a9b6ff', '#f28a3d'], name2: DNAME,
      pow: ['POW', 'BONK', 'POOF', 'ZAP', 'WHAM'], taunt: ['nom nom', 'gotcha', 'mine now', 'hehe', 'oops sorry', 'bonk'], ouch: ['nooo', 'rude!!', 'ow', 'hey!'],
      skin: { bg: ['#fffdf5', '#fbf6e6'], dark: false, fg: '#27234d', dim: '#6c6a86', panel: '#fffef8', pfg: '#27234d', line: '#27234d', lw: 2, r: 4, sketch: true, pal: ['#6b7fe8', '#f28a3d', '#84c46e', '#ffd23f'], good: '#2b9a4a', bad: '#e2362b', font: '"Caveat","Comic Sans MS",cursive', fs: 1.3, mono: '"Caveat","Comic Sans MS",cursive', mw: 700, ms: 1.2, veil: 'rgba(255,253,245,.8)', vfg: '#27234d', slide: '#9fd18b', sbgc: '#9fd18b', sfg: '#1f3b17', sdim: '#3d6330', stag: '#3b4fc4', tsize: 32, frame: 'border:8px solid #fffdf5;border-radius:4px;box-shadow:0 0 0 2px #27234d,0 10px 22px rgba(30,50,20,.35)' },
      piece(c, t, team, bl, seed) { doodlePiece(c, t, team, bl, seed); },
      board(c, g, R) {
        const u = g.u, w = g.w, h = g.h, P = (U, V) => g.proj(U, V); c.lineCap = 'round'; c.lineJoin = 'round';
        c.fillStyle = '#fffdf5'; c.fillRect(0, 0, w, h);
        const vTop = g.unproj(g.cx, 0)[1], vBot = g.unproj(g.cx, h + 4)[1], step = 0.5;
        c.strokeStyle = 'rgba(80,120,200,.16)'; c.lineWidth = 1;
        for (let V = Math.ceil(vTop / step) * step; V <= vBot; V += step) { const y = P(0, V)[1]; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
        for (let U = -24; U <= 32; U += step) { const a = P(U, vTop), b = P(U, vBot); if (Math.max(a[0], b[0]) < -2 || Math.min(a[0], b[0]) > w + 2) continue; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
        const zb = g.Hc / (h - g.hz), um = (10 - g.cx) * zb / u + 4, m0 = P(um, vTop), m1 = P(um, vBot);
        c.strokeStyle = 'rgba(226,70,70,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(m0[0], m0[1]); c.lineTo(m1[0], m1[1]); c.stroke();
        const sx = w - 34, sy = 108; c.strokeStyle = '#e8a21a'; c.lineWidth = 2;
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.2; c.beginPath(); c.moveTo(sx + Math.cos(a) * 12, sy + Math.sin(a) * 12); c.lineTo(sx + Math.cos(a) * (17 + R() * 3), sy + Math.sin(a) * (17 + R() * 3)); c.stroke(); }
        c.fillStyle = 'rgba(255,214,60,.6)'; c.beginPath(); c.arc(sx, sy, 9.5, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.arc(sx, sy + 1.5, 4, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); c.fillStyle = INK; c.fillRect(sx - 4, sy - 3, 1.6, 1.6); c.fillRect(sx + 2.6, sy - 3, 1.6, 1.6);
        c.strokeStyle = '#e8a21a'; c.lineWidth = 1.3; star(c, 30, 108, 6); c.stroke(); star(c, 50, 120, 4); c.stroke();
        for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) {
          const a = P(q, r), b = P(q + 1, r + 1), s = (a[2] + b[2]) / 2;
          c.save(); g.quad(c, r, q, 0.03); c.clip();
          if ((r + q) % 2) { c.fillStyle = 'rgba(132,196,110,.3)'; c.fillRect(a[0] - u, a[1] - 2, u * 2.4, b[1] - a[1] + 4); hatch(c, R, Math.min(a[0], P(q, r + 1)[0]) - 2, a[1] - 2, u * 1.2, b[1] - a[1] + 4, 'rgba(84,160,70,.5)', Math.max(3, u * 0.085 * s), 1.05 + (R() - 0.5) * 0.2, 1.3); }
          else { c.strokeStyle = 'rgba(90,168,69,.35)'; c.lineWidth = 1; for (let i = 0; i < 2; i++) { const gg = P(q + 0.2 + R() * 0.6, r + 0.25 + R() * 0.6); c.beginPath(); c.moveTo(gg[0], gg[1]); c.lineTo(gg[0] + 1, gg[1] - 4 * gg[2]); c.moveTo(gg[0] + 3, gg[1]); c.lineTo(gg[0] + 4, gg[1] - 3 * gg[2]); c.stroke(); } }
          c.restore();
        }
        c.strokeStyle = '#5aa845'; c.lineWidth = 1.3;
        for (let i = 0; i < 7; i++) { const gg = P(R() * 8, -0.08), k = gg[2]; c.beginPath(); c.moveTo(gg[0] - 3, gg[1]); c.lineTo(gg[0] - 1, gg[1] - 6 * k); c.moveTo(gg[0], gg[1]); c.lineTo(gg[0] + 1, gg[1] - 8 * k); c.moveTo(gg[0] + 3, gg[1]); c.lineTo(gg[0] + 4, gg[1] - 5 * k); c.stroke(); }
        c.strokeStyle = 'rgba(40,40,60,.75)'; c.lineWidth = 1.6;
        for (let i = 0; i <= 8; i++) {
          const o1 = 0.15 + R() * 0.15, o2 = 0.15 + R() * 0.15;
          let a = P(-o1, i), b = P(8 + o2, i); pline(c, R, a[0], a[1], b[0], b[1], 1.4, 2);
          a = P(i, -o1); b = P(i, 8 + o2); pline(c, R, a[0], a[1], b[0], b[1], 1.4, 2);
        }
        for (let i = 0; i < 8; i++) {
          const rk = P(-0.38, i + 0.62); hand(c, String(8 - (g.flip ? 7 - i : i)), rk[0], rk[1], Math.min(20, u * 0.48) * rk[2], '#c0392b', 'center', (R() - 0.5) * 0.2);
          const fl = P(i + 0.5, 8.62); hand(c, 'abcdefgh'[g.flip ? 7 - i : i], fl[0], fl[1], Math.min(18, u * 0.42), PENCIL, 'center', (R() - 0.5) * 0.2);
        }
        const fp = P(8.55, 7.6), fx = Math.min(w - 12, fp[0]), fy = fp[1];
        c.strokeStyle = '#4c9a3c'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx - 3, fy + 10, fx, fy + 20); c.stroke();
        c.strokeStyle = '#ff7aa8'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.beginPath(); c.ellipse(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 3.4, 2.2, a, 0, TAU); c.stroke(); }
        c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(fx, fy, 2, 0, TAU); c.fill();
      },
      header(c, g) {
        const w = g.w;
        hand(c, 'Doodle Chess', w / 2, 38, 34, INK, 'center', -0.03);
        const R0 = mulberry(77); c.strokeStyle = '#e2362b'; c.lineWidth = 2.2; c.lineCap = 'round'; pline(c, R0, w / 2 - 74, 46, w / 2 + 76, 44, 2.2, 1);
        hand(c, 'arena ' + (g.ai + 1) + ' of ' + ARENAS.length, w / 2, 62, 15, PENCIL, 'center');
        [-1, 1].forEach(s => { const x = s < 0 ? 28 : w - 28, y = 34, R = mulberry(90 + s); c.strokeStyle = INK; c.lineWidth = 2; wbox(c, R, x - 17, y - 16, 34, 32, 1.5); c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 6 * s, y - 8); c.lineTo(x + 6 * s, y); c.lineTo(x - 6 * s, y + 8); c.stroke(); });
        hand(c, 'score ' + g.score + (g.best ? '  ·  best ' + g.best : ''), 20, 86, 17, PENCIL, 'left');
        const st = g.statusText(); hand(c, st, w - 16, 86, 19, /check/i.test(st) ? '#e2362b' : INK, 'right', 0.02);
      },
      button(c, g, A, b, on, i) {
        const R = mulberry(300 + i);
        if (on) { c.fillStyle = 'rgba(255,230,60,.6)'; c.fillRect(b.x + 3, b.y + 4, b.w - 6, b.h - 7); }
        c.strokeStyle = INK; c.lineWidth = on ? 2.2 : 1.5; c.lineCap = 'round'; wbox(c, R, b.x, b.y, b.w, b.h, 1.6);
        let s = 19; while (s > 12 && !fit(c, b.t, '700 ' + s + 'px ' + HAND, b.w - 6)) s--; hand(c, b.t, b.x + b.w / 2, b.y + 21, s, INK, 'center');
      },
      note(c, g, A, lines) {
        const w = g.w; c.fillStyle = 'rgba(255,253,245,.45)'; c.fillRect(0, 0, w, g.h);
        const nw = Math.min(270, w - 40), nh = 170; c.save(); c.translate(w / 2, (g.yt + g.yb) / 2); c.rotate(-0.035);
        c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-nw / 2 + 5, -nh / 2 + 7, nw, nh); c.fillStyle = '#fff3a0'; c.fillRect(-nw / 2, -nh / 2, nw, nh);
        c.fillStyle = 'rgba(255,255,255,.5)'; c.save(); c.rotate(0.05); c.fillRect(-36, -nh / 2 - 10, 72, 20); c.restore();
        lines.forEach((l, i) => { if (l) hand(c, l.t, 0, -nh / 2 + l.y, i === 0 ? (l.t.length > 22 ? 22 : 30) : l.s * 1.6, l.c || INK, 'center'); });
        c.restore();
      },
      say: { turn: 'your turn!', think: 'hmm... thinking', chk: 'check! nice', chkme: 'CHECK!! save your king', win: 'checkmate! you win!', lose: 'checkmate... orange crew wins', stale: 'stalemate. it\'s a draw', draw: 'it\'s a draw!', t1: 'you\'re the blue crew', t2: 'tap a doodle, then where it goes', tap: 'tap to start', again: 'tap for a new page' }
    };

    /* ---- Arena 3: Pixel Dungeon ---- */
    const PX = '"Press Start 2P","Courier New",monospace';
    const DUNGEON = {
      id: 'dungeon', name: 'Pixel Dungeon', L: 0.22, ps: 1.5, pixel: 3, pixN: 20, tsize: 30,
      font: s => '400 ' + Math.round(s * 0.62) + 'px ' + PX, ui: s => '400 ' + Math.max(7, Math.round(s * 0.72)) + 'px ' + PX,
      ink: '#f1e7ff', dim: '#a99cc2', acc: '#f2b53a', good: '#7ee06a', bad: '#ff4f4f', panel: '#3b3348', pfg: '#e6dcf5', btn: '#3b3348', btnFg: '#f2b53a', btnLine: '#1a1522', onFg: '#1a1522', noteBg: '#2a2235', veil: 'rgba(10,6,16,.55)',
      hl: { last: 'rgba(242,181,58,.35)', sel: 'rgba(120,255,160,.45)', move: 'rgba(242,181,58,.85)', cap: 'rgba(255,79,79,.9)', check: '255,60,60', hint: 'rgba(110,200,255,.95)' },
      ev: ['#f2c552', '#4a2c78'],
      pix: { w: { o: '#2a1606', b: '#e8b84a', h: '#fff2a8', d: '#a8701e' }, b: { o: '#0c0614', b: '#6a3fa0', h: '#a982e6', d: '#3a1f63' } }, pixOpt: team => team === 'b' ? { eyes: '#ff3b3b' } : { eyes: '#2a1606' },
      pow: ['HIT!', 'CRIT!', 'SLAIN', '-1 HP'], taunt: ['HAHA', 'FOOL', 'MINE', 'DOOMED'], ouch: ['ARGH', 'OOF', 'NOO'],
      skin: { bg: ['#1a1424', '#120d1a'], fg: '#f1e7ff', dim: '#a99cc2', panel: '#3b3348', pfg: '#e6dcf5', line: '#f2b53a', pal: ['#f2b53a', '#6a3fa0', '#7ee06a', '#ff4f4f'], font: PX, fw: 400, fs: 0.6, mono: '"VT323","Courier New",monospace', mw: 400, ms: 1.2, slide: '#120d1a', sbgc: '#120d1a', sfg: '#f1e7ff', sdim: '#a99cc2', stag: '#f2b53a', tsize: 18, tfw: 400, tls: '.02em', frame: 'box-shadow:0 0 0 4px #3b3348,0 0 0 8px #120d1a' },
      board(c, g, R) {
        const w = g.w, h = g.h;
        c.fillStyle = '#1a1424'; c.fillRect(0, 0, w, h);
        // brick wall behind the board
        const wallB = g.yt + 10;
        for (let y = 0, row = 0; y < wallB; y += 15, row++) for (let x = (row % 2) * -15; x < w; x += 30) { c.fillStyle = R() < 0.5 ? '#3a3247' : '#332b40'; c.fillRect(x + 1.5, y + 1.5, 27, 12); if (R() < 0.15) { c.fillStyle = '#2b5a2e'; c.fillRect(x + 4 + R() * 18, y + 9, 6, 3); } }
        const fl = c.createLinearGradient(0, wallB, 0, h); fl.addColorStop(0, '#221a2e'); fl.addColorStop(1, '#0e0a14'); c.fillStyle = fl; c.fillRect(0, wallB, w, h - wallB);
        c.fillStyle = '#16111e'; for (let y = wallB + 6; y < h; y += 18) for (let x = (y / 18 % 2) * 20; x < w; x += 40) c.fillRect(x, y, 36, 2);
        // torch brackets (flames are animated in fxBack)
        g.torches = [[24, Math.max(70, g.yt - 30)], [w - 24, Math.max(70, g.yt - 30)]];
        g.torches.forEach(t => { c.fillStyle = '#5a3a1c'; c.fillRect(t[0] - 3, t[1], 6, 18); c.fillStyle = '#8c8c9c'; c.fillRect(t[0] - 6, t[1] + 14, 12, 4); });
        stdBoard(c, g, { fw: 0.5, depth: 16, side: '#2a2433', frame: '#4a4258', light: '#8d8a9e', dark: '#5a5670', labels: '#d6cce8', lfont: s => '400 ' + Math.max(6, Math.round(s * 0.7)) + 'px ' + PX, lsize: 10,
          frameFx: (c, a, b, d, e) => { c.strokeStyle = '#2a2433'; c.lineWidth = 3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.stroke(); },
          sqFx: (c, r, q, dk, R) => { const m = g.proj(q + 0.2 + R() * 0.6, r + 0.2 + R() * 0.6); c.strokeStyle = dk ? '#46425a' : '#77738a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(m[0] + 5 * R() - 2, m[1] + 3); c.lineTo(m[0] + 6 * R(), m[1] + 6 * m[2]); c.stroke(); if (R() < 0.18) { c.fillStyle = '#4f7a3a'; c.fillRect(m[0] - 6, m[1] - 2, 4, 3); } } }, R);
      },
      fxBack(c, g, t) {
        (g.torches || []).forEach((tc, i) => {
          const f = 0.8 + 0.2 * Math.sin(t * 13 + i * 2) + 0.1 * Math.sin(t * 31 + i), x = tc[0], y = tc[1];
          const gl = c.createRadialGradient(x, y - 4, 2, x, y - 4, 60 * f); gl.addColorStop(0, 'rgba(255,170,60,.35)'); gl.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = gl; c.fillRect(x - 70, y - 70, 140, 140);
          const px = 3; c.fillStyle = '#ff6a1a'; c.fillRect(x - 2 * px, y - 3 * px * f, 4 * px, 3 * px * f + 1); c.fillStyle = '#ffc23a'; c.fillRect(x - px, y - 4 * px * f, 2 * px, 3 * px * f); c.fillStyle = '#fff3b0'; c.fillRect(x - px / 2, y - 2 * px * f, px, px * 1.5);
          if (((t * 6 + i * 3) | 0) % 3 === 0) { c.fillStyle = '#ffc23a'; c.fillRect(x + Math.sin(t * 9 + i) * 6, y - 5 * px - ((t * 40) % 20), 2, 2); }
        });
      },
      say: { turn: 'YOUR MOVE', think: 'THE DARK KING PONDERS', chk: 'CHECK!', chkme: 'CHECK! DEFEND!', win: 'VICTORY!', lose: 'YOU DIED', stale: 'STALEMATE', draw: 'DRAW', t1: 'YOU ARE THE GOLD ARMY', t2: 'TAP A PIECE, THEN A SQUARE', tap: 'PRESS START', again: 'CONTINUE?' }
    };

    /* ---- Arena 4: Haunted Hollow ---- */
    const CREEP = '"Creepster","Bangers",cursive';
    function ghostPiece(c, t, team, bl, R) {
      const W = team === 'w';
      c.save(); c.shadowColor = W ? 'rgba(150,255,210,.9)' : 'rgba(255,140,30,.9)'; c.shadowBlur = 9;
      classic(c, t, W ? '#e6fff3' : '#ff7a1a', W ? '#7fd8b0' : '#6a2a00', 0.04, null); c.restore();
      classic(c, t, W ? '#e6fff3' : '#ff7a1a', W ? '#5fb894' : '#6a2a00', 0.04, null);
      if (!W) { c.strokeStyle = 'rgba(140,50,0,.45)'; c.lineWidth = 0.025; [-0.1, 0.1].forEach(x => { c.beginPath(); c.moveTo(x, 0.0); c.quadraticCurveTo(x * 1.6, 0.15, x, 0.29); c.stroke(); }); }
      const ey = EYE[t];
      if (W) {
        c.fillStyle = '#1a1030';
        if (bl) { c.fillRect(-0.1, ey, 0.07, 0.015); c.fillRect(0.03, ey, 0.07, 0.015); }
        else { [-0.065, 0.065].forEach(x => { c.beginPath(); c.ellipse(x, ey, 0.032, 0.05, 0, 0, TAU); c.fill(); }); }
        c.beginPath(); c.ellipse(0, ey + 0.1, 0.025, 0.035, 0, 0, TAU); c.fill();
      } else {
        c.fillStyle = '#ffe14a'; c.shadowColor = '#ffb000'; c.shadowBlur = 6;
        [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 0.03, ey + 0.035); c.lineTo(s * 0.11, ey + 0.035); c.lineTo(s * 0.07, ey - 0.04); c.closePath(); c.fill(); });
        c.beginPath(); c.moveTo(-0.1, ey + 0.08); for (let i = 0; i <= 4; i++) c.lineTo(-0.1 + i * 0.05, ey + (i % 2 ? 0.13 : 0.08)); c.lineTo(0.1, ey + 0.14); c.lineTo(-0.1, ey + 0.14); c.closePath(); c.fill();
        c.shadowBlur = 0;
      }
    }
    const HAUNT = {
      id: 'haunt', name: 'Haunted Hollow', L: 0.28, ps: 1.55, pixel: 0, tsize: 30,
      font: s => '400 ' + Math.round(s * 1.1) + 'px ' + CREEP, ui: s => '700 ' + Math.round(s) + 'px "Space Mono","Courier New",monospace',
      ink: '#efe6ff', dim: '#a796c9', acc: '#ff8a1f', good: '#9dff8a', bad: '#ff4d6d', panel: 'rgba(40,24,60,.85)', pfg: '#efe6ff', btn: '#ff8a1f', btnFg: '#1a0d26', btnLine: '#5b3f80', onFg: '#1a0d26', noteBg: '#1a0d26', veil: 'rgba(8,4,16,.5)',
      hl: { last: 'rgba(255,138,31,.32)', sel: 'rgba(150,255,210,.4)', move: 'rgba(150,255,210,.75)', cap: 'rgba(255,77,109,.9)', check: '255,60,90', hint: 'rgba(190,140,255,.95)' },
      ev: ['#e6fff3', '#ff7a1a'],
      pow: ['BOO!', 'RIP', 'POOF', 'GONE'], taunt: ['boo!', 'mwahaha', 'trick or treat', 'so spooky'], ouch: ['eek!', 'noo', 'rest in pieces'],
      skin: { bg: ['#1a0d26', '#0b0612'], fg: '#efe6ff', dim: '#a796c9', panel: '#2a1840', pfg: '#efe6ff', line: '#ff8a1f', pal: ['#ff8a1f', '#9dffcf', '#b48cff', '#ff4d6d'], font: CREEP, fw: 400, fs: 1.2, mono: '"Space Mono","Courier New",monospace', mw: 700, ms: 0.9, slide: '#0b0612', sbgc: '#0b0612', sfg: '#efe6ff', sdim: '#c9b8ea', stag: '#ff8a1f', tsize: 32, tfw: 400, tls: '.03em', frame: 'border-radius:14px;box-shadow:0 0 0 2px #5b3f80,0 0 26px rgba(255,138,31,.35)' },
      piece(c, t, team, bl, seed) { ghostPiece(c, t, team, bl, mulberry(seed)); },
      board(c, g, R) {
        const w = g.w, h = g.h, gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b0718'); gr.addColorStop(0.45, '#24123a'); gr.addColorStop(1, '#0b0612'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.2 + R() * 0.5) + ')'; c.fillRect(R() * w, R() * g.yt, 1.5, 1.5); }
        const hy0 = g.proj(0, -0.4)[1], mx = w * 0.8, my = Math.max(118, hy0 - 30), mr = 26, mg = c.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 3); mg.addColorStop(0, 'rgba(255,240,190,.35)'); mg.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = mg; c.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
        c.fillStyle = '#f4eccb'; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill(); c.fillStyle = 'rgba(180,170,130,.45)'; [[-9, -6, 6], [8, 5, 8], [-4, 12, 4], [12, -10, 3]].forEach(k => { c.beginPath(); c.arc(mx + k[0], my + k[1], k[2], 0, TAU); c.fill(); });
        // hills, dead trees and tombstones along the far edge
        const hy = g.proj(0, -0.4)[1];
        c.fillStyle = '#140a22'; c.beginPath(); c.moveTo(0, hy + 10); for (let x = 0; x <= w; x += 10) c.lineTo(x, hy - 8 - Math.sin(x * 0.02) * 10 - Math.sin(x * 0.07) * 4); c.lineTo(w, hy + 30); c.lineTo(0, hy + 30); c.closePath(); c.fill();
        const tree = (x, y, s, dir) => { c.strokeStyle = '#0a0512'; c.lineCap = 'round'; const br = (x0, y0, a, l, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; c.lineWidth = Math.max(1, d * 1.6); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); if (d > 0) { br(x1, y1, a - 0.5 - R() * 0.3, l * 0.7, d - 1); br(x1, y1, a + 0.4 + R() * 0.3, l * 0.65, d - 1); } }; br(x, y, -Math.PI / 2 + dir * 0.1, s, 4); };
        tree(26, hy + 4, 34, -1); tree(w - 22, hy + 4, 28, 1);
        [0.2, 0.42, 0.62, 0.86].forEach((f, i) => { const x = w * f, y = hy - 4 + (i % 2) * 4, tw = 14 + (i % 2) * 4, th = 18 + (i % 3) * 3; c.fillStyle = '#3a3150'; c.beginPath(); c.moveTo(x - tw / 2, y); c.lineTo(x - tw / 2, y - th + tw / 2); c.arc(x, y - th + tw / 2, tw / 2, Math.PI, 0); c.lineTo(x + tw / 2, y); c.closePath(); c.fill(); c.fillStyle = '#251d36'; c.fillRect(x - 1.2, y - th + 5, 2.4, 9); c.fillRect(x - 4, y - th + 8, 8, 2.4); });
        stdBoard(c, g, { fw: 0.45, depth: 16, side: '#150c20', frame: '#2b2035', light: '#55604f', dark: '#2c2440', labels: '#b7a6d9', lfont: s => '700 ' + Math.round(s) + 'px "Space Mono",monospace', lsize: 10,
          sqFx: (c, r, q, dk, R) => { if (!dk && R() < 0.5) { const m = g.proj(q + R(), r + R()); c.fillStyle = 'rgba(120,160,90,.25)'; c.beginPath(); c.ellipse(m[0], m[1], 6, 3, 0, 0, TAU); c.fill(); } } }, R);
        // iron fence along the near edge
        const e0 = g.proj(-0.45, 8.45), e1 = g.proj(8.45, 8.45); c.strokeStyle = '#0a0512'; c.lineWidth = 2;
        for (let x = e0[0]; x <= e1[0]; x += 9) { c.beginPath(); c.moveTo(x, e0[1] + 16); c.lineTo(x, e0[1] + 4); c.stroke(); c.fillStyle = '#0a0512'; c.beginPath(); c.moveTo(x - 2.5, e0[1] + 5); c.lineTo(x, e0[1]); c.lineTo(x + 2.5, e0[1] + 5); c.fill(); }
        c.beginPath(); c.moveTo(e0[0], e0[1] + 10); c.lineTo(e1[0], e1[1] + 10); c.stroke();
      },
      fxFront(c, g, t) {
        const w = g.w;
        for (let i = 0; i < 3; i++) { // drifting fog over the board
          const x = ((t * (12 + i * 5) + i * 140) % (w + 240)) - 120, y = g.yt + (g.yb - g.yt) * (0.25 + i * 0.28);
          const fg = c.createRadialGradient(x, y, 4, x, y, 110); fg.addColorStop(0, 'rgba(200,190,255,.10)'); fg.addColorStop(1, 'rgba(200,190,255,0)'); c.fillStyle = fg; c.fillRect(x - 110, y - 50, 220, 100);
        }
        c.fillStyle = '#05020a';
        for (let i = 0; i < 3; i++) { // bats
          const ph = t * (0.5 + i * 0.13) + i * 2.1, x = ((ph * 90) % (w + 80)) - 40, y = 104 + i * 14 + Math.sin(ph * 3) * 8, f = Math.sin(t * 18 + i * 2) * 0.8, s = 0.8 + i * 0.15;
          c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.ellipse(0, 0, 2.6, 3.2, 0, 0, TAU); c.fill();
          [-1, 1].forEach(d => { c.beginPath(); c.moveTo(d * 2, -1); c.quadraticCurveTo(d * 7, -6 * f - 2, d * 12, -2 * f); c.quadraticCurveTo(d * 8, 1, d * 6, 2); c.quadraticCurveTo(d * 4, 0, d * 2, 2); c.closePath(); c.fill(); });
          c.restore();
        }
      },
      say: { turn: 'your move...', think: 'the pumpkins are plotting', chk: 'check!', chkme: 'CHECK! run!', win: 'the ghosts win!', lose: 'the pumpkins got you', stale: 'stalemate', draw: 'a draw', t1: 'you are the ghost crew', t2: 'tap a ghost, then where it floats', tap: 'tap to begin', again: 'tap to haunt again' }
    };

    /* ---- Arena 5: Frostbite Village (Christmas, pixel art) ---- */
    const SILK = '"Silkscreen","Press Start 2P","Courier New",monospace';
    const FROST = {
      id: 'frost', name: 'Frostbite Village', L: 0.22, ps: 1.5, pixel: 3, pixN: 20, tsize: 24,
      font: s => '700 ' + Math.round(s * 0.85) + 'px ' + SILK, ui: s => '400 ' + Math.round(s * 0.95) + 'px ' + SILK,
      ink: '#ffffff', dim: '#bcd3f5', acc: '#ff4a4a', good: '#7dff8a', bad: '#ff4a4a', panel: '#24427a', labelBg: 'rgba(13,24,56,.8)', pfg: '#ffffff', btn: '#d8282f', btnFg: '#ffffff', btnLine: '#0d1838', onFg: '#ffffff', noteBg: '#18305e', veil: 'rgba(8,14,34,.5)',
      hl: { last: 'rgba(255,215,60,.45)', sel: 'rgba(80,220,120,.5)', move: 'rgba(31,138,60,.8)', cap: 'rgba(216,40,47,.9)', check: '255,40,40', hint: 'rgba(255,200,40,.95)' },
      ev: ['#d8282f', '#1f8a3c'],
      pix: { w: { o: '#3a0a0e', b: '#d8282f', h: '#ff7a7a', d: '#8e1218' }, b: { o: '#06200f', b: '#1f8a3c', h: '#5fd27a', d: '#0f5424' } }, pixOpt: team => ({ snow: true, trim: team === 'w' ? '#ffffff' : '#ffd23f', eyes: team === 'w' ? '#3a0a0e' : '#06200f' }),
      pow: ['HO HO!', 'BOOP', 'SNOWED', 'POOF'], taunt: ['ho ho ho', 'naughty list', 'coal for you', 'jingle!'], ouch: ['brrr', 'humbug', 'my cookies'],
      skin: { bg: ['#0d1838', '#23407a'], fg: '#ffffff', dim: '#bcd3f5', panel: '#24427a', pfg: '#ffffff', line: '#ff4a4a', pal: ['#ff4a4a', '#1f8a3c', '#ffd23f', '#bcd3f5'], font: SILK, fw: 700, fs: 0.85, mono: SILK, mw: 400, ms: 0.85, slide: '#23407a', sbgc: '#23407a', sfg: '#ffffff', sdim: '#d6e4fb', stag: '#ffd23f', tsize: 24, tfw: 700, tls: '.02em', frame: 'border-radius:6px;box-shadow:0 0 0 4px #ffffff,0 0 0 8px #d8282f' },
      board(c, g, R) {
        const w = g.w, h = g.h, gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d1838'); gr.addColorStop(0.5, '#23407a'); gr.addColorStop(1, '#3b62a8'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 50; i++) { c.fillStyle = R() < 0.2 ? '#ffe9a0' : '#ffffff'; c.fillRect(R() * w, R() * (g.yt - 10), 2, 2); }
        // aurora ribbon
        c.strokeStyle = 'rgba(90,255,170,.18)'; c.lineWidth = 10; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, 116 + Math.sin(x * 0.02) * 12); c.stroke();
        const hy = g.proj(0, -0.45)[1];
        c.fillStyle = '#dfeaff'; c.beginPath(); c.moveTo(0, hy + 20); for (let x = 0; x <= w; x += 8) c.lineTo(x, hy - 10 - Math.sin(x * 0.018 + 1) * 12); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();
        c.fillStyle = '#b9cdf0'; for (let y = hy + 20; y < h; y += 14) for (let x = (y / 14 % 2) * 10; x < w; x += 26) c.fillRect(x, y, 8, 2);
        const tree = (x, y, s) => { c.fillStyle = '#5a3a1c'; c.fillRect(x - 2, y - 4, 4, 6); for (let k = 0; k < 3; k++) { const ty = y - 4 - k * s * 0.32, tw = s * (0.6 - k * 0.15); c.fillStyle = '#1d5a3a'; c.beginPath(); c.moveTo(x - tw, ty); c.lineTo(x + tw, ty); c.lineTo(x, ty - s * 0.45); c.closePath(); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(x - tw * 0.5, ty - s * 0.2, tw, 2); } c.fillStyle = '#ffd23f'; star(c, x, y - 4 - s * 1.05, 3.5); c.fill(); };
        tree(24, hy + 6, 34); tree(52, hy - 2, 24); tree(w - 26, hy + 6, 30);
        // cabin with a lit window
        const cx = w - 70, cy = hy - 6; c.fillStyle = '#7a4a2a'; c.fillRect(cx - 14, cy - 14, 28, 16); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(cx - 18, cy - 13); c.lineTo(cx, cy - 26); c.lineTo(cx + 18, cy - 13); c.closePath(); c.fill(); c.fillStyle = '#ffd86a'; c.fillRect(cx - 9, cy - 9, 6, 6); c.fillStyle = '#4a2a14'; c.fillRect(cx + 3, cy - 9, 6, 11);
        stdBoard(c, g, { fw: 0.45, depth: 12, side: '#b01c24', frame: '#ffffff', light: '#f4f8ff', dark: '#9cc3ea', labels: '#d8282f', lfont: s => '700 ' + Math.round(s) + 'px ' + SILK, lsize: 10,
          frameFx: (c, a, b, d, e) => { c.save(); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.clip(); c.strokeStyle = '#d8282f'; c.lineWidth = 7; for (let x = e[0] - 400; x < d[0] + 400; x += 18) { c.beginPath(); c.moveTo(x, d[1] + 10); c.lineTo(x + 400, d[1] - 390); c.stroke(); } c.restore(); },
          sqFx: (c, r, q, dk, R) => { if (dk && R() < 0.5) { const m = g.proj(q + 0.2 + R() * 0.6, r + 0.2 + R() * 0.6); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(m[0] - 1, m[1] - 4, 2, 8); c.fillRect(m[0] - 4, m[1] - 1, 8, 2); } } }, R);
        const t0 = g.proj(0, 0), t1 = g.proj(8, 0), b0 = g.proj(0, 8), b1 = g.proj(8, 8); c.strokeStyle = '#7aa6d6'; c.lineWidth = 2; c.beginPath(); c.moveTo(t0[0], t0[1]); c.lineTo(t1[0], t1[1]); c.lineTo(b1[0], b1[1]); c.lineTo(b0[0], b0[1]); c.closePath(); c.stroke();
      },
      fxBack(c, g, t) { // twinkling string lights along the far edge
        const cols = ['#ff4a4a', '#ffd23f', '#4ad8ff', '#5fd27a'];
        for (let i = 0; i <= 16; i++) { const p = g.proj(-0.45 + i * (8.9 / 16), -0.45), on = ((t * 3 + i) | 0) % 2; c.fillStyle = cols[i % 4]; c.globalAlpha = on ? 1 : 0.35; c.fillRect(p[0] - 2, p[1] - 2, 5, 6); if (on) { c.globalAlpha = 0.25; c.fillRect(p[0] - 5, p[1] - 5, 11, 12); } }
        c.globalAlpha = 1;
      },
      fxFront(c, g, t) {
        if (!g.snow) { const R = mulberry(5); g.snow = []; for (let i = 0; i < 70; i++) g.snow.push([R(), R(), 0.4 + R() * 0.8, R() * 6]); }
        c.fillStyle = 'rgba(255,255,255,.85)';
        g.snow.forEach(s => { const y = ((s[1] * g.h + t * 28 * s[2]) % (g.h + 10)) - 5, x = (s[0] * g.w + Math.sin(t * s[2] + s[3]) * 10 + g.w) % g.w, z = s[2] > 0.9 ? 3 : 2; c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, z, z); });
      },
      say: { turn: 'YOUR MOVE', think: 'THE ELVES ARE THINKING', chk: 'CHECK!', chkme: 'CHECK! UH OH', win: 'MERRY CHECKMATE!', lose: 'THE ELVES WIN', stale: 'STALEMATE', draw: 'DRAW', t1: 'YOU ARE TEAM SANTA', t2: 'TAP A PIECE, THEN A SQUARE', tap: 'TAP TO START', again: 'TAP TO PLAY AGAIN' }
    };

    /* ---- Arena 6: Neon Grid ---- */
    const ORB = '"Orbitron","Righteous",sans-serif';
    const NEON = {
      id: 'neon', name: 'Neon Grid', L: 0.32, ps: 1.55, pixel: 0, tsize: 26,
      font: s => '800 ' + Math.round(s * 0.95) + 'px ' + ORB, ui: s => '500 ' + Math.round(s * 0.95) + 'px ' + ORB,
      ink: '#e9f9ff', dim: '#9a7ac4', acc: '#3cf2ff', good: '#7dff6a', bad: '#ff3c8a', panel: 'rgba(30,8,60,.85)', pfg: '#e9f9ff', btn: '#ff3cc8', btnFg: '#14002a', btnLine: '#ff3cc8', onFg: '#07000f', noteBg: '#12001f', veil: 'rgba(7,0,15,.55)',
      hl: { last: 'rgba(255,60,200,.25)', sel: 'rgba(60,242,255,.35)', move: 'rgba(60,242,255,.9)', cap: 'rgba(255,60,138,.95)', check: '255,60,138', hint: 'rgba(255,232,60,.95)' },
      ev: ['#3cf2ff', '#ff3cc8'],
      pow: ['ZAP', 'DEREZZ', 'K.O.', 'BZZT'], taunt: ['GG', 'EZ', 'CALCULATED', '+1'], ouch: ['ERR 404', 'LAG!', 'NOOO'],
      skin: { bg: ['#12001f', '#07000f'], fg: '#e9f9ff', dim: '#b06ad0', panel: '#3a0f60', pfg: '#ffe8ff', line: '#ff3cc8', glow: 10, pal: ['#3cf2ff', '#ff3cc8', '#ffe83c', '#7dff6a'], font: ORB, fw: 800, fs: 0.9, mono: '"Space Mono","Courier New",monospace', mw: 700, ms: 0.88, slide: '#07000f', sbgc: '#07000f', sfg: '#e9f9ff', sdim: '#c690e6', stag: '#3cf2ff', tsize: 24, tfw: 800, tls: '.05em', tcase: 'uppercase', frame: 'box-shadow:0 0 0 2px #ff3cc8,0 0 28px rgba(255,60,200,.45)' },
      piece(c, t, team) {
        const col = team === 'w' ? '#3cf2ff' : '#ff3cc8';
        c.save(); c.shadowColor = col; c.shadowBlur = 10; classic(c, t, team === 'w' ? '#06222e' : '#2a0624', col, 0.05, null); c.restore();
        classic(c, t, 'rgba(0,0,0,0)', team === 'w' ? '#c8fbff' : '#ffd0f2', 0.018, null);
      },
      board(c, g, R) {
        const w = g.w, h = g.h, P = (U, V) => g.proj(U, V), gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#07000f'); gr.addColorStop(0.35, '#1d0036'); gr.addColorStop(1, '#07000f'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        const hy = P(0, -0.6)[1], sx = w / 2, sr = Math.min(80, w * 0.2), sy = hy - 6;
        c.save(); c.beginPath(); c.rect(0, 0, w, hy); c.clip();
        const sg = c.createLinearGradient(0, sy - sr, 0, sy); sg.addColorStop(0, '#ffe83c'); sg.addColorStop(1, '#ff3cc8'); c.fillStyle = sg; c.shadowColor = '#ff3cc8'; c.shadowBlur = 30; c.beginPath(); c.arc(sx, sy, sr, Math.PI, 0); c.fill(); c.shadowBlur = 0;
        c.fillStyle = '#1d0036'; for (let i = 0; i < 6; i++) { const y = sy - sr * 0.55 + i * sr * 0.1; c.fillRect(sx - sr, y, sr * 2, 1.5 + i * 1.1); }
        c.fillStyle = '#12002a'; c.beginPath(); c.moveTo(0, hy); for (let x = 0; x <= w; x += 20) c.lineTo(x, hy - 6 - Math.abs(Math.sin(x * 0.05)) * 18 * (Math.abs(x - sx) > sr ? 1 : 0.2)); c.lineTo(w, hy); c.closePath(); c.fill();
        c.restore();
        // grid floor stretching to the horizon
        c.strokeStyle = 'rgba(255,60,200,.35)'; c.lineWidth = 1;
        const vTop = -0.6, vBot = g.unproj(g.cx, h + 4)[1];
        for (let V = Math.ceil(vTop); V <= vBot; V += 1) { const y = P(0, V)[1]; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
        for (let U = -24; U <= 32; U += 1) { const a = P(U, vTop), b = P(U, vBot); if (Math.max(a[0], b[0]) < -2 || Math.min(a[0], b[0]) > w + 2) continue; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
        c.fillStyle = '#ff3cc8'; c.fillRect(0, hy - 1, w, 2);
        stdBoard(c, g, { fw: 0.3, depth: 10, side: '#3a0f60', frame: '#12001f', light: '#151a3a', dark: '#0a0a1c', grid: 'rgba(60,242,255,.55)', gridW: 1.2, labels: '#3cf2ff', lfont: s => '500 ' + Math.round(s) + 'px ' + ORB, lsize: 9,
          frameFx: (c, a, b, d, e) => { c.save(); c.shadowColor = '#ff3cc8'; c.shadowBlur = 14; c.strokeStyle = '#ff3cc8'; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.stroke(); c.restore(); } }, R);
      },
      fxBack(c, g, t) { const p = 0.5 + 0.5 * Math.sin(t * 2), a = g.proj(0, 0), b = g.proj(8, 0); c.strokeStyle = 'rgba(60,242,255,' + (0.25 + p * 0.4) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); },
      say: { turn: 'YOUR MOVE', think: 'COMPUTING...', chk: 'CHECK', chkme: 'CHECK! WARNING', win: 'YOU WIN', lose: 'GAME OVER', stale: 'STALEMATE', draw: 'DRAW', t1: 'YOU ARE CYAN', t2: 'TAP A PIECE, THEN A SQUARE', tap: 'TAP TO START', again: 'TAP TO RETRY' }
    };

    const ARENAS = [WALNUT, DOODLE, DUNGEON, HAUNT, FROST, NEON];
    // default arena follows the season, like Greg Kart (until you pick one)
    const seasonArena = () => { const m = new Date().getMonth(); return m === 9 ? 3 : m === 11 ? 4 : 1; };

    let ai0 = seasonArena(); try { const s = localStorage.getItem(ARENA_K); if (s != null && ARENAS[+s]) ai0 = +s; } catch (_) {}
    Object.assign(sk, SKBASE, ARENAS[ai0].skin);

    return Object.assign({
      sk, hold: true, noVeil: true, fsAspect: 0.72, title: 'Chess', how: 'You are white. Tap a piece, then tap where it should go. The arrows up top switch arenas.',
      mp: true, mpKind: 'chess', mpMin: 2, mpSub: '2 players, everyone else can watch', mpNote: 'Chess is 1 vs 1: the first friend to join plays, anyone after that watches.', mpWhy: '', net: null, flip: false,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], pos: null, sel: null, moves: [], last: null, think: 0, over: false, keep: false, ply: 0, status: '', lvl: 1, hist: [], hint: null,
      t: 0, anim: null, poofs: [], bubble: null, sprites: null, spriteKey: '', boardC: null, boardKey: '', msg: '',
      ai: ai0, A: ARENAS[ai0], st: 'turn', elo: 1000, drag: false, req: null, hreq: null, gen: 0, ev: null, evShow: 0.5, reps: {}, thinking: false,
      /* ---------- geometry: flat board, or a sheet seen at an angle with pieces standing on it ---------- */
      geom() {
        const A = this.A, w = this.w, h = this.h, L = A.L, k = L ? 0.9 : 1, head = L ? 0.12 : 0.03, top = 96, foot = 166;
        const bw = Math.max(150, Math.min(w - 48, (h - top - foot) / (k + head))), u = bw / 8, bh = bw * k;
        const extra = Math.max(0, h - (top + bw * head + bh + foot));
        this.L = L; this.u = u; this.cs = u; this.bw = bw; this.cx = w / 2 + (A.wobble ? 6 : 0);
        this.yt = Math.round(top + bw * head + extra * 0.3); this.yb = this.yt + bh;
        if (L) { this.Hc = bh / (1 - 1 / (1 + L)); this.hz = this.yb - this.Hc; }
      },
      proj(U, V) { if (!this.L) return [this.cx + (U - 4) * this.u, this.yt + V * this.u, 1]; const z = 1 + this.L * (1 - V / 8); return [this.cx + (U - 4) * this.u / z, this.hz + this.Hc / z, 1 / z]; },
      unproj(x, y) { if (!this.L) return [(x - this.cx) / this.u + 4, (y - this.yt) / this.u]; if (y <= this.hz + 1) return null; const z = this.Hc / (y - this.hz); return [(x - this.cx) * z / this.u + 4, 8 * (1 - (z - 1) / this.L)]; },
      vr(r) { return this.flip ? 7 - r : r; }, vq(q) { return this.flip ? 7 - q : q; },
      myCol() { return this.net ? this.net.col : 'w'; },
      squash(r) { r = this.vr(r); if (!this.L) return 1; const a = this.proj(0, r), b = this.proj(0, r + 1); return (b[1] - a[1]) / (this.u * (a[2] + b[2]) / 2); },
      pieceSize(s) { return this.u * s * this.A.ps; },
      // where a piece's feet go (flat boards centre the piece in its square instead)
      foot(U, V) { const p = this.proj(U, V); if (!this.L) p[1] += 0.44 * this.pieceSize(1) / 1.25; return p; },
      sqCenter(r, q) { return this.proj(this.vq(q) + 0.5, this.vr(r) + 0.5); },
      sqFoot(r, q) { return this.foot(this.vq(q) + 0.5, this.vr(r) + 0.5); },
      quad(c, r, q, ins, R) {
        r = this.vr(r); q = this.vq(q);
        const j = () => (R ? (R() - 0.5) * 0.06 : 0);
        const a = this.proj(q + ins + j(), r + ins + j()), b = this.proj(q + 1 - ins + j(), r + ins + j()), d = this.proj(q + 1 - ins + j(), r + 1 - ins + j()), e = this.proj(q + ins + j(), r + 1 - ins + j());
        c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath();
      },
      layout() { this.geom(); this.boardKey = ''; this.spriteKey = ''; },
      /* ---------- arenas ---------- */
      setArena(i) {
        i = (i + ARENAS.length) % ARENAS.length; this.ai = i; this.A = ARENAS[i]; this.snow = null;
        try { localStorage.setItem(ARENA_K, String(i)); } catch (_) {}
        this.restyle(); this.layout(); sfx(520 + i * 40, 0.06, 0.05, 'triangle');
      },
      restyle() {
        const s = Object.assign(this.sk, SKBASE, this.A.skin); this._bgc = null; this._ovc = null;
        try { [s.font, s.mono].forEach(f => { const m = f.match(/"([^"]+)"/); if (m) { document.fonts.load('400 20px "' + m[1] + '"'); document.fonts.load('700 20px "' + m[1] + '"'); } }); } catch (_) {}
        const el = this.canvas && this.canvas.closest && this.canvas.closest('.slide'); if (!el) return;
        const bgc = s.bg[1];
        el.style.background = bgc; el.style.setProperty('--sfg', s.fg); el.style.setProperty('--sdim', 'color-mix(in srgb,' + s.fg + ' 84%,transparent)'); el.style.setProperty('--stag', s.stag);
        el.style.setProperty('--sbgc', bgc); el.style.setProperty('--capbg', 'color-mix(in srgb,' + bgc + ' 93%,transparent)'); el.style.setProperty('--tfont', s.font); el.style.setProperty('--tfw', s.tfw); el.style.setProperty('--tsize', s.tsize + 'px'); el.style.setProperty('--tcase', s.tcase); el.style.setProperty('--tls', s.tls);
        const av = el.querySelector('.av'); if (av) { av.style.background = s.pal[0]; av.style.color = lum(s.pal[0]) > 0.55 ? '#111' : '#fff'; }
        try { if (games[cur] === this) theme(s); } catch (_) {}
      },
      /* ---------- game flow ---------- */
      reset() {
        this.geom(); try { this.best = +localStorage.getItem(SAVE_K) || 0; const se = +localStorage.getItem(ELO_K); if (se) this.elo = clamp(se, ELO_MIN, ELO_MAX); } catch (_) {}
        this.gen++; SFISH.cancel(this.req); SFISH.cancel(this.hreq); this.req = null; this.hreq = null; this.thinking = false;
        this.pos = start(); this.hist = []; this.reps = {}; this.reps[keyOf(this.pos)] = 1; this.hint = null; this.sel = null; this.moves = []; this.last = null; this.think = 0; this.over = false; this.ply = 0; this.ev = null; this.evShow = 0.5;
        this.st = 'turn'; this.floats = []; this.poofs = []; this.anim = null; this.bubble = null; if (!this.keep) this.score = 0; this.keep = false; this.state = 'ready';
      },
      enter() { SFISH.init(); this.restyle(); if (this.net) return; if (!this.pos || this.over || this.state !== 'run') this.reset(); else if (this.pos.turn === 'b' && !this.thinking && !this.anim) this.think = 0.3; },
      saveBest() { this.best = Math.max(this.best, this.score); try { localStorage.setItem(SAVE_K, String(this.best)); } catch (_) {} },
      statusText() {
        if (this.st === 'opp' && this.net) { const n = (this.net.names[other(this.net.col || 'w')] || 'friend') + "'s move"; return this.A.say.turn === this.A.say.turn.toUpperCase() ? n.toUpperCase() : n; }
        if (this.st === 'watch' && this.net) { const n = (this.net.names[this.pos.turn] || '') + ' to move'; return this.A.say.turn === this.A.say.turn.toUpperCase() ? n.toUpperCase() : n; }
        return this.A.say[this.st] || '';
      },
      engineLabel() { if (this.net) return 'online · lobby ' + (NET.s ? NET.s.code : '-'); const s = SFISH.state; return s === 'ready' ? 'stockfish 11' : s === 'dead' ? 'built-in bot' : 'loading stockfish...'; },
      jsMove() { const ms = legal(this.pos, this.pos.turn); if (!ms.length) return null; const e = this.elo, rnd = curveAt(e, [[250, 0.6], [800, 0.3], [1200, 0.12], [1600, 0]]); if (Math.random() < rnd) return pick(ms); return pickMove(this.pos, this.pos.turn, e < 1000 ? 1 : e < 1800 ? 2 : 3); },
      setElo(e) { e = clamp(Math.round(e / 50) * 50, ELO_MIN, ELO_MAX); if (e !== this.elo) { this.elo = e; if (e % 250 === 0) sfx(400 + e / 8, 0.03, 0.03, 'sine'); } try { localStorage.setItem(ELO_K, String(e)); } catch (_) {} },
      setEval(info, sign) { if (info) this.ev = { t: info.t, v: info.v * sign }; },
      startAI() {
        const g = this.gen, plan = eloPlan(this.elo), ms = legal(this.pos, 'b'); if (!ms.length) return;
        this.thinking = true; this.st = 'think';
        const done = m => { if (g !== this.gen || this.over || this.pos.turn !== 'b') return; this.thinking = false; this.req = null; if (!m) m = this.jsMove(); if (m) this.doMove(m, 'b'); };
        if (SFISH.state === 'dead') { done(this.jsMove()); return; }
        const r = SFISH.ask(fenOf(this.pos, this.ply), plan, (uci, info, lines) => { if (g === this.gen) this.setEval(info, -1); const u = choose(lines, plan) || uci; done(u && u !== '(none)' ? fromUci(this.pos, u) || fromUci(this.pos, uci) : null); });
        this.req = r;
        // still downloading the engine? don't keep the player waiting: the built-in bot covers this move
        if (r) setTimeout(() => { if (this.req === r && SFISH.state !== 'ready') { SFISH.cancel(r); done(this.jsMove()); } }, 6000);
      },
      undo() {
        if (this.net || this.state !== 'run' || this.over || this.pos.turn !== 'w' || this.hist.length < 2 || this.anim) return;
        this.gen++; SFISH.cancel(this.hreq); this.hreq = null;
        for (let i = 0; i < 2; i++) { const h = this.hist.pop(); this.reps[h.key] = (this.reps[h.key] || 1) - 1; unmake(this.pos, h.m, h.u); }
        const l = this.hist[this.hist.length - 1]; this.last = l ? [l.m.fr, l.m.fc, l.m.tr, l.m.tc] : null; this.sel = null; this.moves = []; this.hint = null; this.think = 0;
        this.st = 'turn'; this.ply = Math.max(0, this.ply - 2); this.score = Math.max(0, this.score - 10); sfx(300, 0.08, 0.04, 'sine');
      },
      giveHint() {
        if (this.net || this.state !== 'run' || this.over || this.pos.turn !== 'w' || this.anim || this.hreq) return;
        const g = this.gen; this.score = Math.max(0, this.score - 5); sfx(660, 0.12, 0.04, 'sine');
        const use = m => { if (g !== this.gen || this.over || this.pos.turn !== 'w') return; if (!m) m = pickMove(this.pos, 'w', 2); if (m) { this.hint = m; this.sel = null; this.moves = []; } };
        if (SFISH.state === 'ready') this.hreq = SFISH.ask(fenOf(this.pos, this.ply), { ms: 600 }, (uci, info) => { this.hreq = null; if (g === this.gen) this.setEval(info, 1); use(uci && uci !== '(none)' ? fromUci(this.pos, uci) : null); });
        else use(null);
      },
      btnRects() {
        const g = this.yb + 96, w = this.w, r = [];
        if (this.net) {
          const inL = NET.s ? 'lobby ' + NET.s.code : 'lobby';
          if (this.net.col) r.push({ k: 'resign', t: this.over ? (this.net.role === 'host' ? 'rematch' : 'waiting...') : 'resign', x: 19, y: g + 38, w: (w - 32) / 2 - 6, h: 30 });
          r.push({ k: 'lobby', t: inL, x: this.net.col ? w / 2 + 3 : 19, y: g + 38, w: this.net.col ? (w - 32) / 2 - 6 : w - 38, h: 30 });
          return r;
        }
        const bw = (w - 38 - 12) / 3, inL = NET.s && NET.s.kind === 'chess';
        r.push({ k: 'hint', t: 'hint (-5)', x: 19, y: g + 38, w: bw, h: 30 });
        r.push({ k: 'undo', t: (this.A.wobble ? 'erase' : 'undo') + ' (-10)', x: 19 + bw + 6, y: g + 38, w: bw, h: 30 });
        r.push({ k: 'friends', t: inL ? 'lobby ' + NET.s.code : 'vs friend', x: 19 + (bw + 6) * 2, y: g + 38, w: bw, h: 30 });
        return r;
      },
      /* ---------- online play (GregNet): host and the first friend play, anyone else watches ---------- */
      mpBegin(data, me) {
        this.net = { role: me === 'h' ? 'host' : 'client', me, data, col: data.w === me ? 'w' : data.b === me ? 'b' : null, names: data.names, n: data.n };
        this.flip = this.net.col === 'b'; window.__mpGame = this;
        this.reset(); this.boardKey = ''; this.state = 'run'; this.st = this.net.col === 'w' ? 'turn' : this.net.col ? 'opp' : 'watch';
        try { JING('start'); } catch (_) {}
      },
      mpHostStart(players) {
        if (players.length < 2) return null;
        const a = players[0], b = players[1], n = ((this.net && this.net.n) || 0) + 1, wFirst = n === 1 ? Math.random() < 0.5 : this.net && this.net.data.w !== a.id;
        const W = wFirst ? a : b, B = wFirst ? b : a;
        const data = { w: W.id, b: B.id, names: { w: W.name, b: B.name }, n };
        this.mpBegin(data, 'h'); return data;
      },
      mpClientStart(data, me) { this.mpBegin(data, me); },
      mpRematch() { if (!this.net || this.net.role !== 'host' || !NET.s) return; const d = this.mpHostStart(NET.s.players); if (d) NET.start(d); },
      mpApply(d) {
        if (!d || d.n !== this.ply || this.over) return false;
        const m = legal(this.pos, this.pos.turn).find(m => m.fr === d.fr && m.fc === d.fc && m.tr === d.tr && m.tc === d.tc && (m.promo || '') === (d.p || ''));
        if (!m) return false; this.doMove(m, this.pos.turn); return true;
      },
      mpMoved(m, n) { const d = { t: 'mv', n, fr: m.fr, fc: m.fc, tr: m.tr, tc: m.tc, p: m.promo || '' }; if (this.net.role === 'host') NET.bcast(d); else NET.send(d); },
      mpOver(winner, why) {
        if (this.over) return; const S = this.A.say, col = this.net.col;
        this.over = true; this.st = 'over'; this.state = 'dead'; this.dead = 0; this.sel = null; this.moves = [];
        const up = S.turn === S.turn.toUpperCase(), cs = t => up ? t.toUpperCase() : t;
        this.msg = !winner ? cs(why || S.draw) : col ? cs(winner === col ? 'you win!' : 'you lose') : (this.net.names[winner] || 'someone') + cs(' wins');
        this.mpWon = !!winner && winner === col;
        this.overWhy = winner ? why || '' : '';
        if (winner && winner === col) { try { JING('win'); } catch (_) {} } else if (winner) { try { JING('over'); } catch (_) {} }
      },
      mpResign() {
        if (!this.net || !this.net.col || this.over) return;
        const d = { t: 'rs', c: this.net.col, n: this.net.n };
        if (this.net.role === 'host') NET.bcast(d); else NET.send(d);
        this.mpOver(other(this.net.col), (this.net.names[this.net.col] || '') + ' resigned');
      },
      mpMsg(from, d) {
        if (!this.net || !d || typeof d !== 'object') return;
        const host = this.net.role === 'host', data = this.net.data;
        if (d.t === 'mv') {
          if (host) { if (data[this.pos.turn] !== from) return; if (this.mpApply(d)) NET.bcast(d); }
          else this.mpApply(d);
        } else if (d.t === 'rs' && d.n === this.net.n) {
          if (host) { if (data[d.c] !== from) return; NET.bcast(d); }
          this.mpOver(other(d.c), (this.net.names[d.c] || '') + ' resigned');
        } else if (d.t === 'gone' && !host) this.mpOver(other(d.c), (this.net.names[d.c] || 'they') + ' left');
      },
      mpLeft(id) {
        if (!this.net || this.net.role !== 'host' || this.over) return;
        const c = this.net.data.w === id ? 'w' : this.net.data.b === id ? 'b' : null; if (!c) return;
        NET.bcast({ t: 'gone', c }); this.mpOver(other(c), (this.net.names[c] || 'they') + ' left');
      },
      mpLobby() { if (this.net) { this.over = true; this.state = 'dead'; this.dead = 0; this.msg = this.msg || 'back to the lobby'; } },
      mpEnd(reason) { const was = !!this.net; this.net = null; this.flip = false; if (window.__mpGame === this) window.__mpGame = null; if (was) { this.reset(); this.boardKey = ''; } this.mpWhy = reason || ''; },
      capturedBy(col) { const out = []; this.hist.forEach(h => { if (h.who !== col) return; const p = h.u.cap || h.u.epcap; if (p) out.push(p); }); return out; },
      afterMove(who) {
        const p = this.pos, next = p.turn, ms = legal(p, next), chk = inCheck(p, next), S = this.A.say; this.ply++;
        const draw = msg => { this.over = true; this.st = 'over'; this.keep = true; this.msg = msg; this.state = 'dead'; this.dead = 0; };
        if (this.net) {
          if (!ms.length) { this.mpOver(chk ? who : null, chk ? 'checkmate' : S.stale); return; }
          if ((this.reps[keyOf(p)] || 0) >= 3 || bareKings(p) || this.ply > 300) { this.mpOver(null, S.draw); return; }
          this.st = next === this.net.col ? (chk ? 'chkme' : 'turn') : this.net.col ? (chk ? 'chk' : 'opp') : (chk ? 'chk' : 'watch');
          if (chk) { sfx(500, 0.15, 0.06); buzz(20); }
          return;
        }
        if (!ms.length) {
          this.over = true; this.st = 'over';
          if (chk) {
            if (who === 'w') { this.score += Math.max(50, Math.round(this.elo / 40) * 10); this.saveBest(); this.keep = true; this.msg = S.win; this.state = 'dead'; this.dead = 0; try { JING('win'); } catch (_) {} }
            else { this.shake = 0.5; this.flash = 0.3; this.finish(); this.saveBest(); this.msg = S.lose; }
          } else draw(S.stale);
          return;
        }
        if ((this.reps[keyOf(p)] || 0) >= 3 || bareKings(p) || this.ply > 300) { draw(S.draw); return; }
        this.st = chk ? (next === 'w' ? 'chkme' : 'chk') : (next === 'w' ? 'turn' : 'think');
        if (chk) { sfx(500, 0.15, 0.06); buzz(20); }
        if (next === 'b') this.think = 0.45;
      },
      doMove(m, who) {
        const A = this.A, pc = this.pos.b[m.fr][m.fc], cap = this.pos.b[m.tr][m.tc] || (m.ep ? this.pos.b[m.fr][m.tc] : null);
        const u = make(this.pos, m), key = keyOf(this.pos); this.reps[key] = (this.reps[key] || 0) + 1;
        this.hist.push({ m, u, who, key }); this.hint = null; this.last = [m.fr, m.fc, m.tr, m.tc]; this.sel = null; this.moves = [];
        this.anim = { m, p: m.promo ? pc[0] + m.promo : pc, k: 0, dur: 0.3, cap, who };
        if (who === 'b' && cap && A.taunt && Math.random() < 0.7) this.bubble = { t: pick(A.taunt), age: 0, r: m.tr, c: m.tc };
        else if (who === 'w' && cap && A.ouch && Math.random() < 0.5) this.bubble = { t: A.name2 && Math.random() < 0.3 ? 'not my ' + A.name2[cap[1]] : pick(A.ouch), age: 0, r: m.tr, c: m.tc };
        if (!cap) sfx(320 + Math.random() * 60, 0.05, 0.04, 'triangle');
        this.afterMove(who);
      },
      land() {
        const a = this.anim; this.anim = null; const m = a.m;
        const [X, Y, s] = this.sqFoot(m.tr, m.tc), S = this.pieceSize(s);
        if (a.cap) {
          sfx(200, 0.1, 0.07, 'square'); buzz(12);
          this.poofs.push({ x: X, y: Y - S * 0.35, s, age: 0, word: this.A.pow ? pick(this.A.pow) : '', seed: (Math.random() * 1e9) | 0 });
          if (a.who === this.myCol()) { const pts = Math.round(VAL[a.cap[1]] / 100) * 5; this.score += pts; this.saveBest(); this.floats.push({ t: '+' + pts, x: X, y: Y - S * 0.8, age: 0, c: 'good' }); }
        } else sfx(260, 0.04, 0.03, 'sine');
      },
      pieceAt(x, y) {
        const me = this.myCol();
        for (let rv = 7; rv >= 0; rv--) for (let q = 0; q < 8; q++) {
          const r = this.vr(rv), p = this.pos.b[r][q]; if (!p || p[0] !== me) continue;
          const [X, Y, s] = this.sqFoot(r, q), S = this.pieceSize(s);
          if (x > X - S * 0.3 && x < X + S * 0.3 && y > Y - S * 0.74 && y < Y + S * 0.06) return [r, q];
        }
        return null;
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          const p = ptrPos(cv, e);
          if (p[1] < 62 && (p[0] < 56 || p[0] > this.w - 56)) { this.setArena(this.ai + (p[0] < 56 ? -1 : 1)); return; }
          const sl = this.slider(); if (!this.net && this.state !== 'dead' && p[1] >= sl.y - 18 && p[1] <= sl.y + 18 && p[0] >= sl.x0 - 16 && p[0] <= sl.x1 + 16) { this.drag = true; this.setElo(sl.at(p[0])); try { cv.setPointerCapture(e.pointerId); } catch (_) {} return; }
          const bt = this.btnRects().find(b => p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h);
          if (bt && (bt.k === 'friends' || bt.k === 'lobby')) { if (bt.k === 'lobby' && this.net && this.net.role === 'host' && this.over && NET.s) NET.toLobby(); LOBBY.open(this); return; }
          if (bt && bt.k === 'resign') { if (this.over) this.mpRematch(); else this.mpResign(); return; }
          if (bt && this.state !== 'dead') { if (bt.k === 'hint') this.giveHint(); else this.undo(); return; }
          if (this.net) { if (this.state === 'dead') { if (this.dead > 0.6 && this.net.role === 'host') this.mpRematch(); return; } }
          else if (this.kick()) return;
          const me = this.myCol();
          if (this.state !== 'run' || this.over || !me || this.pos.turn !== me || this.anim) return;
          const uv = this.unproj(p[0], p[1]); let r = -1, c = -1;
          if (uv) { c = Math.floor(uv[0]); r = Math.floor(uv[1]); }
          const onBoard = c >= 0 && r >= 0 && c <= 7 && r <= 7;
          if (onBoard) { r = this.vr(r); c = this.vq(c); }
          if (onBoard) { const mv = this.moves.find(m => m.tr === r && m.tc === c); if (mv) { const n = this.ply; this.doMove(mv, me); if (this.net) this.mpMoved(mv, n); return; } }
          let hit = this.pieceAt(p[0], p[1]);
          if (!hit && onBoard && this.pos.b[r][c] && this.pos.b[r][c][0] === me) hit = [r, c];
          if (hit) { this.sel = hit; this.moves = legal(this.pos, me).filter(m => m.fr === hit[0] && m.fc === hit[1]); sfx(420, 0.03, 0.03); }
          else { this.sel = null; this.moves = []; }
        });
        cv.addEventListener('pointermove', e => { if (this.drag) this.setElo(this.slider().at(ptrPos(cv, e)[0])); });
        const up = () => { if (this.drag) { this.drag = false; sfx(620, 0.05, 0.04, 'sine'); } };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      slider() { const x0 = 30, x1 = this.w - 30, y = this.yb + 114; return { x0, x1, y, at: x => ELO_MIN + clamp((x - x0) / (x1 - x0), 0, 1) * (ELO_MAX - ELO_MIN), xOf: e => x0 + (e - ELO_MIN) / (ELO_MAX - ELO_MIN) * (x1 - x0) }; },
      drawSlider(c) {
        if (this.net) {
          const A = this.A, s = this.slider(), N = this.net.names, me = this.net.col;
          const lab = k => (N[k] || '?') + (me === k ? ' (you)' : '');
          const t = (A.say.turn === A.say.turn.toUpperCase() ? 'WHITE ' : 'white ') + lab('w') + '   ·   ' + (A.say.turn === A.say.turn.toUpperCase() ? 'BLACK ' : 'black ') + lab('b');
          if (A.wobble) hand(c, t, this.w / 2, s.y + 4, 17, INK, 'center'); else say(c, A.say.turn === A.say.turn.toUpperCase() ? t.toUpperCase() : t, this.w / 2, s.y + 4, A.ui(11), A.ink, 'center');
          return;
        }
        const A = this.A, s = this.slider(), x = s.xOf(this.elo), e = this.elo, lab = e >= ELO_MAX ? 'MAX' : String(e);
        const head = (e >= ELO_MAX ? 'bot' : 'bot ' + lab + ' elo') + '  ·  ' + eloTier(e), y = s.y;
        if (A.wobble) {
          const R = mulberry(61); c.strokeStyle = INK; c.lineWidth = 2; c.lineCap = 'round'; pline(c, R, s.x0, y, s.x1, y, 1.4, 2);
          c.strokeStyle = '#e2362b'; c.lineWidth = 4; pline(c, mulberry(62), s.x0, y, x, y, 1.2, 1);
          for (let k = 500; k < ELO_MAX; k += 500) { const tx = s.xOf(k); c.strokeStyle = PENCIL; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tx, y + 6); c.lineTo(tx, y + 11); c.stroke(); }
          c.fillStyle = '#fff3a0'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 10, 0, TAU); c.fill(); c.stroke();
          hand(c, head, s.x0 - 8, y - 15, 19, INK, 'left');
          return;
        }
        const th = 6;
        c.fillStyle = A.panel || 'rgba(255,255,255,.15)'; if (A.labelBg) c.fillStyle = A.labelBg; rr(c, s.x0, y - th / 2, s.x1 - s.x0, th, A.pixel ? 0 : 3); c.fill();
        if (A.btnLine) { c.strokeStyle = A.btnLine; c.lineWidth = 1; c.stroke(); }
        c.fillStyle = A.acc; rr(c, s.x0, y - th / 2, Math.max(th, x - s.x0), th, A.pixel ? 0 : 3); c.fill();
        c.fillStyle = A.dim; for (let k = 500; k < ELO_MAX; k += 500) c.fillRect(Math.round(s.xOf(k)) - 0.5, y + 6, 1, 4);
        if (A.pixel) { c.fillStyle = A.acc; c.fillRect(Math.round(x) - 8, y - 8, 16, 16); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(Math.round(x) - 8, y - 8, 16, 3); c.strokeStyle = A.btnLine || '#000'; c.lineWidth = 2; c.strokeRect(Math.round(x) - 8, y - 8, 16, 16); }
        else { c.save(); c.shadowColor = A.acc; c.shadowBlur = this.drag ? 14 : 6; c.fillStyle = A.acc; c.beginPath(); c.arc(x, y, this.drag ? 12 : 10, 0, TAU); c.fill(); c.restore(); c.strokeStyle = A.onFg || '#000'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, this.drag ? 12 : 10, 0, TAU); c.stroke(); }
        if (A.labelBg) { c.fillStyle = A.labelBg; rr(c, s.x0 - 14, y - 30, Math.min(s.x1 - s.x0 + 28, 250), 18, 4); c.fill(); }
        say(c, A.say.turn === A.say.turn.toUpperCase() ? head.toUpperCase() : head, s.x0 - 10, y - 16, A.ui(11), A.ink, 'left');
      },
      key(e) {
        if (e.key === 'u' || e.key === 'U') { this.undo(); return true; }
        if (e.key === 'h' || e.key === 'H') { this.giveHint(); return true; }
        if (e.key === '[' || e.key === 'ArrowLeft') { this.setArena(this.ai - 1); return true; }
        if (e.key === ']' || e.key === 'ArrowRight') { this.setArena(this.ai + 1); return true; }
        if (e.key === '-' || e.key === '_') { this.setElo(this.elo - 100); return true; }
        if (e.key === '=' || e.key === '+') { this.setElo(this.elo + 100); return true; }
        if (e.key === ' ' || e.key === 'Enter') { this.kick(); return true; }
        return false;
      },
      tick(dt) {
        this.t += dt; this.decay(dt);
        this.poofs.forEach(p => p.age += dt); this.poofs = this.poofs.filter(p => p.age < 0.7);
        if (this.bubble) { this.bubble.age += dt; if (this.bubble.age > 1.6) this.bubble = null; }
        if (this.anim) { this.anim.k += dt / this.anim.dur; if (this.anim.k >= 1) this.land(); }
        if (this.state === 'run') this.mpWhy = '';
        if (this.ev) { const e = this.ev, f = e.t === 'mate' ? (e.v > 0 ? 1 : 0) : 1 / (1 + Math.exp(-e.v / 260)); this.evShow += (f - this.evShow) * Math.min(1, dt * 4); }
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.think > 0 && !this.anim && !this.net) { this.think -= dt; if (this.think <= 0 && !this.over && this.pos.turn === 'b' && !this.thinking) this.startAI(); }
      },
      /* ---------- cached art ---------- */
      buildSprites() {
        const A = this.A, d = this.d || 1, S = Math.ceil(this.pieceSize(1) * d), key = A.id + S;
        if (this.spriteKey === key && this.sprites) return; this.spriteKey = key; this.sprites = {};
        'PNBRQK'.split('').forEach((t, ti) => ['w', 'b'].forEach(team => {
          if (A.pix) { const sp = pixelPiece(S, A.pixN || 20, t, A.pix[team], A.pixOpt ? A.pixOpt(team) : null); this.sprites[team + t + '0'] = sp; this.sprites[team + t + '1'] = sp; return; }
          [0, 1].forEach(bl => {
            const o = document.createElement('canvas'); o.width = S; o.height = S; const x = o.getContext('2d');
            x.translate(S / 2, S * 0.5); x.scale(S / 1.25, S / 1.25);
            if (A.L && !A.wobble) { x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(0.02, 0.41, 0.3, 0.07, 0, 0, TAU); x.fill(); }
            A.piece(x, t, team, bl, 1000 + ti * 17 + (team === 'b' ? 5 : 0));
            this.sprites[team + t + bl] = o;
          });
        }));
      },
      buildBoard() {
        const A = this.A, d = this.d || 1, W = Math.ceil(this.w * d), H = Math.ceil(this.h * d), key = A.id + W + 'x' + H + ':' + this.bw + ':' + this.yt + (this.flip ? 'f' : '');
        if (this.boardKey === key && this.boardC) return; this.boardKey = key;
        const o = document.createElement('canvas'); o.width = W; o.height = H; const c = o.getContext('2d');
        if (A.pixel) { // draw small, blow it up with hard pixels, then add crisp coordinates on top
          const lo = document.createElement('canvas'); lo.width = Math.ceil(this.w / A.pixel); lo.height = Math.ceil(this.h / A.pixel); const x = lo.getContext('2d'); x.scale(1 / A.pixel, 1 / A.pixel);
          this._lowres = true; this._labs = null; A.board(x, this, mulberry(4242)); this._lowres = false;
          c.imageSmoothingEnabled = false; c.drawImage(lo, 0, 0, lo.width * A.pixel * d, lo.height * A.pixel * d); c.imageSmoothingEnabled = true;
          c.scale(d, d); if (this._labs) stdLabels(c, this, this._labs);
        } else { c.scale(d, d); A.board(c, this, mulberry(4242)); }
        this.boardC = o;
      },
      drawSprite(c, key, x, footY, S, sy) {
        const s = this.sprites[key]; if (!s) return; sy = sy || 1;
        c.save(); c.translate(x, footY); c.scale(1, sy); c.drawImage(s, -S / 2, -S * 0.836, S, S); c.restore();
      },
      drawCaptured(c, list, x, y, team) {
        const sz = Math.min(22, this.u * 0.55); list.sort((a, b) => VAL[b[1]] - VAL[a[1]]);
        list.forEach((p, i) => { const s = this.sprites[team + p[1] + '1']; if (s) { c.globalAlpha = 0.9; c.drawImage(s, x + i * sz * 0.6, y - sz / 2, sz, sz); c.globalAlpha = 1; } });
      },
      ring(c, X, Y, s, sq, rad, col, lw, seed) {
        const R = mulberry(seed), rx = this.u * s * rad; c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
        for (let i = 0; i <= 18; i++) { const an = i / 18 * TAU * 1.1 + 0.4, j = 1 + (R() - 0.5) * 0.12; c.lineTo(X + Math.cos(an) * rx * j, Y + Math.sin(an) * rx * sq * j); }
        c.stroke();
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, u = this.u, t = this.t, A = this.A, H = A.hl;
        this.buildSprites(); this.buildBoard();
        c.save(); if (this.shake) c.translate((Math.random() - 0.5) * this.shake * 10, (Math.random() - 0.5) * this.shake * 10);
        c.drawImage(this.boardC, 0, 0, w, h);
        if (A.fxBack) A.fxBack(c, this, t);
        (A.header || stdHeader)(c, this, A);
        // captured pieces, engine name, eval bar
        const left = this.proj(0, 8)[0], right = this.proj(8, 8)[0];
        this.drawCaptured(c, this.capturedBy('w'), left, this.yb + 38, 'b');
        this.drawCaptured(c, this.capturedBy('b'), left, this.yb + 60, 'w');
        if (A.labelBg) { c.fillStyle = A.labelBg; rr(c, right - 112, this.yb + 30, 116, this.ev ? 40 : 18, 4); c.fill(); }
        say(c, this.engineLabel(), right, this.yb + 42, A.ui(9), A.dim, 'right');
        if (this.ev) {
          const e = this.ev, y = this.yb + 78, bw = right - left, f = this.evShow;
          c.fillStyle = A.ev[1]; c.fillRect(left, y, bw, 6); c.fillStyle = A.ev[0]; c.fillRect(left, y, bw * f, 6);
          c.strokeStyle = A.dim; c.lineWidth = 1; c.strokeRect(left + 0.5, y + 0.5, bw - 1, 5);
          const txt0 = e.t === 'mate' ? 'M' + Math.abs(e.v) : (e.v >= 0 ? '+' : '') + (e.v / 100).toFixed(1);
          say(c, 'eval ' + txt0, right, this.yb + 64, A.ui(9), A.dim, 'right');
        }
        // highlights on the board
        const hl = (r, q, col, ins) => { c.fillStyle = col; this.quad(c, r, q, ins, A.wobble ? mulberry(r * 8 + q + 9) : null); c.fill(); };
        if (this.last) { hl(this.last[0], this.last[1], H.last, 0.05); hl(this.last[2], this.last[3], H.last, 0.05); }
        if (this.sel) hl(this.sel[0], this.sel[1], H.sel, 0.04);
        const kc = this.pos && inCheck(this.pos, this.pos.turn) ? findK(this.pos, this.pos.turn) : null;
        if (kc) {
          const [X, Y, s] = this.sqCenter(kc[0], kc[1]), sq = this.squash(kc[0]);
          if (A.wobble) for (let k = 0; k < 2; k++) this.ring(c, X, Y, s, sq, 0.5, 'rgba(' + H.check + ',.9)', 2.6, 5 + k + ((t * 8) | 0));
          else { c.save(); this.quad(c, kc[0], kc[1], 0); c.clip(); const gr = c.createRadialGradient(X, Y, 1, X, Y, u * s * 0.75); gr.addColorStop(0, 'rgba(' + H.check + ',.9)'); gr.addColorStop(1, 'rgba(' + H.check + ',0)'); c.fillStyle = gr; c.fillRect(X - u, Y - u, u * 2, u * 2); c.restore(); }
        }
        this.moves.forEach(m => {
          const [X, Y, s] = this.sqCenter(m.tr, m.tc), sq = this.squash(m.tr);
          if (this.pos.b[m.tr][m.tc] || m.ep) { if (A.wobble) this.ring(c, X, Y, s, sq, 0.46, H.cap, 2.4, m.tr * 9 + m.tc); else { c.strokeStyle = H.cap; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, u * s * 0.45, u * s * 0.45 * sq, 0, 0, TAU); c.stroke(); } }
          else { c.fillStyle = H.move; c.beginPath(); c.ellipse(X, Y, u * s * 0.13, u * s * 0.13 * sq, 0, 0, TAU); c.fill(); }
        });
        if (this.hint) {
          const m = this.hint, [x0, y0] = this.sqCenter(m.fr, m.fc), [x1, y1] = this.sqCenter(m.tr, m.tc), an = Math.atan2(y1 - y0, x1 - x0);
          c.strokeStyle = H.hint; c.lineWidth = 3.5; c.lineCap = 'round';
          if (A.wobble) pline(c, mulberry(31), x0, y0, x1, y1, 2, 1); else { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
          c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(an - 0.5) * 12, y1 - Math.sin(an - 0.5) * 12); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(an + 0.5) * 12, y1 - Math.sin(an + 0.5) * 12); c.stroke();
        }
        // pieces, back row first so the front ones overlap them
        if (A.pixel) c.imageSmoothingEnabled = false;
        const a = this.anim, items = [];
        for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) {
          const p = this.pos.b[r][q]; if (!p) continue; if (a && a.m.tr === r && a.m.tc === q) continue;
          items.push({ v: this.vr(r) + 0.5, f: () => {
            const [X, Y, s] = this.sqFoot(r, q), ph = r * 1.7 + q * 2.3, bl = ((t * 0.9 + ph * 0.37) % 4.2) < 0.13 ? 1 : 0;
            const sel = this.sel && this.sel[0] === r && this.sel[1] === q, bob = sel ? 1 + 0.07 * Math.sin(t * 9) : (A.L ? 1 + 0.025 * Math.sin(t * 2.2 + ph) : 1);
            this.drawSprite(c, p[0] + p[1] + bl, X, Y - (sel ? u * s * 0.12 : 0), this.pieceSize(s), bob);
          } });
        }
        if (a) {
          const k = Math.min(1, a.k), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          if (a.cap) { const cr = a.m.ep ? a.m.fr : a.m.tr, cq = a.m.tc; items.push({ v: this.vr(cr) + 0.5, f: () => { const [cx, cy, s] = this.sqFoot(cr, cq); c.globalAlpha = 1 - k * 0.5; this.drawSprite(c, a.cap[0] + a.cap[1] + '0', cx, cy, this.pieceSize(s), 1 - k * 0.15); c.globalAlpha = 1; } }); }
          const f0 = this.vq(a.m.fc), t0 = this.vq(a.m.tc), r0 = this.vr(a.m.fr), r1 = this.vr(a.m.tr);
          const U = f0 + 0.5 + (t0 - f0) * e, V = r0 + 0.5 + (r1 - r0) * e;
          items.push({ v: V + 0.01, f: () => {
            const [X, Y, s] = this.foot(U, V), hop = Math.sin(Math.PI * k) * u * s * (a.p[1] === 'N' ? 0.8 : 0.4);
            if (A.L) { c.save(); c.globalAlpha = 0.25; c.fillStyle = '#000'; c.beginPath(); c.ellipse(X, Y, u * s * 0.3, u * s * 0.3 * this.squash(this.vr(Math.min(7, Math.floor(V)))), 0, 0, TAU); c.fill(); c.restore(); }
            this.drawSprite(c, a.p[0] + a.p[1] + '0', X, Y - hop, this.pieceSize(s), 1 + Math.sin(Math.PI * k) * 0.08);
          } });
        }
        items.sort((x, y) => x.v - y.v).forEach(it => it.f());
        c.imageSmoothingEnabled = true;
        if (kc && A.wobble) { const [X, Y, s] = this.sqFoot(kc[0], kc[1]); hand(c, '!!', X + u * s * 0.42, Y - this.pieceSize(s) * 0.7, u * s * 0.5, '#e2362b', 'center', 0.2); }
        // capture poofs
        this.poofs.forEach(p => {
          const R = mulberry(p.seed), k = p.age / 0.7, cs = u * p.s; c.save(); c.globalAlpha = 1 - k;
          if (A.wobble) { c.strokeStyle = INK; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + R(), dd = cs * (0.25 + k * 0.6), r0 = cs * (0.12 + R() * 0.08) * (1 - k * 0.3); c.beginPath(); c.arc(p.x + Math.cos(an) * dd, p.y + Math.sin(an) * dd * 0.8, r0, 0, TAU); c.stroke(); } }
          else for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + R(), dd = cs * (0.2 + k * 0.8 * (0.6 + R() * 0.4)), z = Math.max(2, cs * 0.1 * (1 - k)); c.fillStyle = i % 2 ? A.acc : A.ink; if (A.pixel) c.fillRect(Math.round(p.x + Math.cos(an) * dd), Math.round(p.y + Math.sin(an) * dd * 0.8), z, z); else { c.beginPath(); c.arc(p.x + Math.cos(an) * dd, p.y + Math.sin(an) * dd * 0.8, z / 2, 0, TAU); c.fill(); } }
          if (p.word) { if (A.wobble) hand(c, p.word, p.x, p.y - cs * 0.6 - k * 16, cs * 0.55, '#e2362b', 'center', (R() - 0.5) * 0.4); else say(c, p.word, p.x, p.y - cs * 0.6 - k * 16, A.font(Math.max(12, cs * 0.4)), A.acc, 'center', (R() - 0.5) * 0.3); }
          c.restore();
        });
        // speech bubble from whoever just got taken (or did the taking)
        if (this.bubble) {
          const b = this.bubble, [X, Y0, s] = this.sqFoot(b.r, b.c), Y = Y0 - this.pieceSize(s) * 0.55, bx = clamp(X, 64, w - 64), by = Math.max(54, Y - u * 0.75), k = Math.min(1, b.age * 6);
          c.save(); c.globalAlpha = b.age > 1.3 ? (1.6 - b.age) / 0.3 : 1; c.translate(bx, by); c.scale(k, k);
          const fnt = A.wobble ? '700 18px ' + HAND : A.ui(12); c.font = fnt; const tw = c.measureText(b.t).width + 22;
          c.fillStyle = A.wobble ? '#fffef6' : (A.noteBg || A.panel); c.strokeStyle = A.wobble ? INK : A.acc; c.lineWidth = 1.8;
          if (A.wobble) { c.beginPath(); c.ellipse(0, 0, tw / 2, 16, 0, 0, TAU); } else rr(c, -tw / 2, -14, tw, 28, A.pixel ? 0 : 10);
          c.fill(); c.stroke(); c.beginPath(); c.moveTo(-6, 13); c.lineTo(X - bx, Y - by); c.lineTo(6, 14); c.fill(); c.stroke(); c.fillRect(-7, 9, 14, 5);
          say(c, b.t, 0, A.wobble ? 6 : 4, fnt, A.wobble ? INK : A.ink, 'center'); c.restore();
        }
        this.drawSlider(c);
        this.btnRects().forEach((b, i) => { const on = false; if (A.button) A.button(c, this, A, b, on, i); else stdBtn(c, this, A, b, on); });
        this.floats.forEach(f => { if (A.wobble) hand(c, f.t, f.x, f.y - f.age * 30, 22, '#2b9a4a', 'center'); else say(c, f.t, f.x, f.y - f.age * 30, A.font(18), A.good, 'center'); });
        if (A.fxFront) A.fxFront(c, this, t);
        c.restore();
        if (this.flash) { c.fillStyle = 'rgba(226,54,43,' + this.flash * 0.35 + ')'; c.fillRect(0, 0, w, h); }
        if (this.state !== 'run') {
          const S = A.say, NN = this.net, lines = NN ? [{ t: this.msg, y: 52, s: 24, c: this.mpWon ? A.good : A.ink }, { t: this.overWhy || '', y: 90, s: 12, c: A.dim }, { t: (NN.names.w || '?') + ' vs ' + (NN.names.b || '?'), y: 112, s: 10, c: A.dim }, this.dead > 0.6 ? { t: NN.role === 'host' ? (S.tap === S.tap.toUpperCase() ? 'TAP FOR A REMATCH' : 'tap for a rematch') : (S.tap === S.tap.toUpperCase() ? 'WAITING FOR THE HOST...' : 'waiting for the host...'), y: 146, s: 15, c: A.wobble ? '#e2362b' : A.acc } : null]
            : this.state === 'ready' && this.mpWhy ? [{ t: A.wobble ? 'Doodle Chess' : A.name, y: 44, s: 26 }, { t: this.mpWhy, y: 82, s: 12, c: A.bad || A.acc }, { t: S.t2, y: 108, s: 11, c: A.dim }, { t: S.tap, y: 146, s: 15, c: A.wobble ? '#e2362b' : A.acc }]
            : this.state === 'ready'
            ? [{ t: A.wobble ? 'Doodle Chess' : A.name, y: 44, s: 26 }, { t: S.t1, y: 78, s: 13, c: A.wobble ? '#4152b8' : A.acc }, { t: S.t2, y: 104, s: 11, c: A.dim }, { t: S.tap, y: 146, s: 15, c: A.wobble ? '#e2362b' : A.acc }]
            : [{ t: this.msg, y: 52, s: 24, c: this.msg === S.win ? A.good : A.ink }, { t: 'score ' + this.score + '   best ' + this.best, y: 90, s: 12, c: A.dim }, { t: 'vs ' + (SFISH.state === 'ready' ? 'stockfish' : 'bot') + ' · ' + (this.elo >= ELO_MAX ? 'max' : this.elo + ' elo'), y: 112, s: 10, c: A.dim }, this.dead > 0.6 ? { t: S.again, y: 146, s: 15, c: A.wobble ? '#e2362b' : A.acc } : null];
          (A.note || stdNote)(c, this, A, lines);
        }
      }
    }, MIX);
  }
  skin('chess', { bg: ['#2b1a10', '#1a0f08'], fg: '#f4e4c8', dim: '#7a5a3a', panel: '#f0d9b5', pfg: '#2b1a10', line: '#d9a864', pal: ['#d9a864', '#b58863', '#7a4e2d', '#e8c58a'], good: '#7fb069', bad: '#d1495b', font: '"Playfair Display","Georgia",serif', mono: '"Courier Prime","Courier New",monospace', slide: '#2b1a10', sbgc: '#2b1a10', sfg: '#f4e4c8', sdim: '#d9bf99', stag: '#e8c58a' });
  NEW_SLIDES.push(mk(makeChess(SKINS.chess), 'Chess', SKINS.chess, 'Chess against real Stockfish, in six arenas: the walnut club, my doodle notebook, a pixel dungeon, a haunted graveyard, a snowy pixel village and a neon grid. Easy to full-strength Stockfish, hints and undo.', '#chess #stockfish #arenas #strategy', 14.2e9, 5.1e9, 2.6e9, 'chess'));

