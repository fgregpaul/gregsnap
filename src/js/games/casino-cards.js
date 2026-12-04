  /* ===== stage 5l: casino night. solitaire, blackjack, hold'em, roulette, slots, crash, mines. play chips only. ===== */
  const SUITS = ['♠', '♥', '♦', '♣'], RANKS = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
  const rankTxt = r => RANKS[r] || String(r);
  const newDeck = (n) => { const d = []; for (let k = 0; k < (n || 1); k++) for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) d.push({ r, s }); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
  const isRed = cd => cd.s === 1 || cd.s === 2;
  function drawCardX(c, x, y, w, h, cd, up, back, hi) {
    const r = Math.max(3, w * 0.1);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.roundRect(x + 1, y + 2, w, h, r); c.fill();
    if (!up) { c.fillStyle = back || '#1f4fbf'; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x + 2.5, y + 2.5, w - 5, h - 5, r * 0.7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; for (let k = -h; k < w; k += 6) { c.beginPath(); c.moveTo(x + Math.max(3, k), y + Math.max(3, -k + 3)); c.lineTo(x + Math.min(w - 3, k + h), y + Math.min(h - 3, h - 3 - Math.max(0, k + h - w))); c.stroke(); } return; }
    c.fillStyle = hi ? '#fff8d0' : '#ffffff'; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.strokeStyle = hi ? '#ffb000' : 'rgba(0,0,0,.25)'; c.lineWidth = hi ? 2.5 : 1; c.stroke();
    const col = isRed(cd) ? '#d62839' : '#16161d', fs = Math.max(9, Math.round(w * 0.3)); c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '700 ' + fs + 'px "Georgia",serif'; c.fillText(rankTxt(cd.r), x + w * 0.08, y + fs * 0.95);
    c.font = Math.round(fs * 0.85) + 'px sans-serif'; c.fillText(SUITS[cd.s], x + w * 0.08, y + fs * 1.8);
    if (h > w * 1.2) { c.font = Math.round(w * 0.5) + 'px sans-serif'; c.textAlign = 'center'; c.fillText(SUITS[cd.s], x + w * 0.58, y + h * 0.78); }
    c.textAlign = 'left';
  }
  const cbtn = (c, b, label, on, sk, disabled) => { box(c, b.x, b.y, b.w, b.h, { fill: disabled ? 'rgba(255,255,255,.08)' : on ? sk.pal[0] : sk.panel, r: Math.min(12, b.h / 2), hard: 0, soft: 0, lw: sk.lw ? 2 : 0, line: sk.line }); txt(c, label, b.x + b.w / 2, b.y + b.h / 2 + 4, Math.min(13, b.h * 0.38), disabled ? 'rgba(255,255,255,.35)' : on ? onC(sk.pal[0]) : sk.pfg, 'center', MONO); };
  const inB = (b, p) => b && p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h;
  const brow = (x, y, w, h, n, gap) => { const bw = (w - gap * (n - 1)) / n, out = []; for (let i = 0; i < n; i++) out.push({ x: x + i * (bw + gap), y, w: bw, h }); return out; };
  const CHIPS = { chips: 1000, loans: 0 };
  const chipMix = {
    bank() { return this.chips; },
    pay(n) { this.chips += n; this.best = Math.max(this.best, this.chips); this.score = this.chips; },
    loan() { if (this.casino) { this.floats.push({ t: 'Out of galaxies. Open a crate to get more.', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'bad' }); sfx(200, 0.12, 0.03, 'sine'); try { window.__toCrate && window.__toCrate(); } catch (_) {} return; } this.chips += 500; this.loans = (this.loans || 0) + 1; this.score = this.chips; this.floats.push({ t: 'Greg loaned you 500 ' + (this.casino ? 'galaxies' : 'chips'), x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); sfx(520, 0.15, 0.04, 'sine'); }
  };

