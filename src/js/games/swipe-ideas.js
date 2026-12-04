  /* ---------- game 4: Swipe Ideas (approve or pass) ---------- */
  const IDEAS = [
    ['Uber for Uber', 1], ['Blockchain, but for sandwiches', 1], ['An AI that replaces the AI', 1], ['Air by subscription. $9 a breath', 1],
    ['LinkedIn for dogs', 1], ['Tinder for houseplants', 1], ['Smart socks. They have Wi-Fi', 1], ['Cloud storage for your feelings', 1],
    ['Crypto, but it is a mattress', 1], ['Netflix for staring out windows', 1], ['Metaverse for one person', 1], ['Disrupting Tuesday', 1],
    ['A bakery that sells bread', 0], ['Fixes pipes. Fair price.', 0], ['Software with no AI in it', 0], ['Profitable since day one', 0],
    ['A pen that writes', 0], ['Customer support that answers', 0], ['A product people need', 0], ['A quietly good dentist', 0],
    ['A hardware store that is open', 0], ['A spreadsheet. Just a spreadsheet.', 0], ['Locally owned laundromat', 0], ['A bridge, for crossing', 0]
  ];
  const swipe = {
    state: 'ready', score: 0, best: 0, patience: 1, card: null, dx: 0, dragging: false, sx: 0, moved: 0, fly: null, flash: 0, flashGood: true, shake: 0, dead: 0, pid: null,
    reset() { this.state = 'ready'; this.score = 0; this.patience = 1; this.dx = 0; this.dragging = false; this.fly = null; this.card = pick(IDEAS); },
    enter() { this.reset(); },
    raw(e) { const r = this.canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; },
    kick() {
      if (this.state === 'ready') { this.state = 'run'; return true; }
      if (this.state === 'dead') { if (this.dead > 0.6) { this.reset(); this.state = 'run'; } return true; }
      return false;
    },
    down(e) {
      if (this.kick() || this.fly) return;
      this.dragging = true; this.sx = this.raw(e).x; this.moved = 0; this.dx = 0; this.pid = e.pointerId;
      try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
    },
    move(e) {
      if (!this.dragging || e.pointerId !== this.pid) return;
      this.dx = this.raw(e).x - this.sx; this.moved = Math.max(this.moved, Math.abs(this.dx));
    },
    up(e) {
      if (!this.dragging || e.pointerId !== this.pid) return;
      this.dragging = false;
      if (Math.abs(this.dx) > this.w * 0.18) this.decide(this.dx > 0 ? 1 : -1);
      else if (this.moved < 10) this.decide(this.raw(e).x > this.w / 2 ? 1 : -1);
      else this.dx = 0;
    },
    swipe(d) { if (this.kick()) return; this.decide(d); },
    decide(d) {
      if (this.state !== 'run' || this.fly) return;
      const ok = (d === 1) === !!this.card[1];
      this.fly = { d, t: 0, card: this.card, dx: this.dx }; this.dx = 0;
      if (ok) { this.score++; this.patience = Math.min(1, this.patience + 0.12); this.flashGood = true; this.flash = 0.35; }
      else { this.patience -= 0.3; this.flashGood = false; this.flash = 0.45; this.shake = 0.8; }
      this.card = pick(IDEAS);
      if (this.patience <= 0) { this.state = 'dead'; this.dead = 0; this.best = Math.max(this.best, this.score); }
    },
    tick(dt) {
      this.shake = Math.max(0, this.shake - dt * 3); this.flash = Math.max(0, this.flash - dt * 2.4);
      if (this.fly) { this.fly.t += dt; if (this.fly.t > 0.25) this.fly = null; }
      if (this.state === 'dead') this.dead += dt;
      if (this.state === 'run') {
        this.patience -= dt * (0.07 + Math.min(0.12, this.score * 0.004));
        if (this.patience <= 0) { this.patience = 0; this.state = 'dead'; this.dead = 0; this.best = Math.max(this.best, this.score); }
      }
    },
  };

