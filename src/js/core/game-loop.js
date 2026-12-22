  /* ---------- game loop plumbing ---------- */
  const games = [];
  let cur = 0;
  let paused = false;
  const insets = canvas => {
    if (document.documentElement.classList.contains('solo')) { const sl0 = canvas.closest && canvas.closest('.slide'); return [0, 18, 0, sl0, null]; } /* standalone: keep a strip at the bottom for "a Greg Paul production" */
    if (document.documentElement.classList.contains('fs')) { const sl0 = canvas.closest && canvas.closest('.slide'); return [0, 0, 0, sl0, sl0 && sl0.querySelector('.cap')]; }
    const sl = canvas.closest && canvas.closest('.slide'), top = document.querySelector('.top'), cap = sl && sl.querySelector('.cap');
    const rw = parseFloat(getComputedStyle(canvas).getPropertyValue('--railw'));
    return [top ? Math.round(top.offsetHeight) || 58 : 58, cap ? Math.round(cap.offsetHeight) || 150 : 150, isNaN(rw) ? 58 : rw, sl, cap];
  };
  const TOPI = 58;
  function mount(canvas, g) {
    g.canvas = canvas; g.ctx = canvas.getContext('2d'); g.w = 0; g.h = 0; g.W = 0; g.H = 0; g.ox = 0; g.oy = TOPI; g.d = 1;
    const realRect = canvas.getBoundingClientRect.bind(canvas);
    canvas.getBoundingClientRect = () => { const r = realRect(); return new DOMRect(r.left + g.ox, r.top + g.oy, g.w, g.h); };
    const raw = g.draw;
    g.draw = function () {
      SK = this.sk || SKINS.comic; GM = this;
      const c = this.ctx, d = this.d;
      c.setTransform(d, 0, 0, d, 0, 0);
      if (!this._bgc || this._bgc.width !== canvas.width || this._bgc.skinName !== SK.name) {
        const o = document.createElement('canvas'); o.width = canvas.width; o.height = canvas.height;
        const x = o.getContext('2d'); x.scale(o.width / this.W, o.height / this.H);
        paintBg(x, this.W, this.H, SK, this.bgc); o.skinName = SK.name; this._bgc = o;
      }
      c.drawImage(this._bgc, 0, 0, this.W, this.H);
      c.save(); c.translate(this.ox, this.oy);
      try { raw.call(this); } catch (e) { if (!this._drawErr) { this._drawErr = 1; console.error(e); } }
      c.restore();
      post(this);
    };
    const fit = () => {
      if (g._asleep && g.inited) { g._stale = true; return; } /* off-screen: lay out when it wakes (iOS bar changes used to redraw all 120 games) */
      const r = realRect(); if (!r.width || !r.height) { g._stale = true; return; } /* not in the page right now */
      const d = Math.min(window.devicePixelRatio || 1, 2);
      g.W = Math.round(r.width); g.H = Math.round(r.height);
      if (!g.W || !g.H) return;
      const ins = g.noInset ? [0, 0, 0, null, null] : insets(canvas); if (ins[3]) ins[3].style.setProperty('--caph', ins[1] + 'px');
      g.d = d; g.ox = 0; g.oy = ins[0]; g.w = g.W - ins[2]; g.h = Math.max(120, g.H - ins[0] - ins[1]);
      if (g.fsAspect && document.documentElement.classList.contains('fs')) { const mw = Math.round(g.h * g.fsAspect); if (g.w > mw) { g.ox = Math.round((g.w - mw) / 2); g.w = mw; } } /* portrait-only games stay a centred column in fullscreen */
      if (g._asleep) { canvas.width = 1; canvas.height = 1; } else { canvas.width = g.W * d; canvas.height = g.H * d; } /* see canvas sleep */
      g.ctx.setTransform(d, 0, 0, d, 0, 0);
      g._bgc = null; g._ovc = null;
      SK = g.sk || SKINS.comic; GM = g;
      if (g.layout) g.layout();
      if (g.inited) g.draw();
    };
    { const ro = new ResizeObserver(fit); ro.observe(canvas); const cp = canvas.closest && canvas.closest('.slide') && canvas.closest('.slide').querySelector('.cap'); if (cp) ro.observe(cp, { box: 'border-box' }); const tp = document.querySelector('.top'); if (tp) ro.observe(tp, { box: 'border-box' }); window.addEventListener('resize', fit); }
    /* canvas sleep: a full-screen canvas (+ its cached background and overlay) is ~12 MB on a phone, and the feed has 120+ of them.
       iPhones kill the tab ("A problem repeatedly occurred") once canvases pass a few hundred MB, so only slides near the
       current one keep a real-size canvas; the rest shrink to 1x1 and get their pixels back when you scroll near them. */
    g._sleep = () => { if (g._asleep) return; g._asleep = true; canvas.width = 1; canvas.height = 1; g._bgc = null; g._ovc = null; };
    g._wake = () => {
      if (!g._asleep) return; g._asleep = false;
      const r = realRect();
      if (g._stale || !g.W || Math.round(r.width) !== g.W || Math.round(r.height) !== g.H) { g._stale = false; fit(); return; }
      canvas.width = g.W * g.d; canvas.height = g.H * g.d; g.ctx.setTransform(g.d, 0, 0, g.d, 0, 0); g._bgc = null; g._ovc = null;
      if (g.inited) { SK = g.sk || SKINS.comic; GM = g; g.draw(); }
    };
    fit(); g._stale = false;
    SK = g.sk || SKINS.comic; GM = g;
    g.reset(); g.inited = true; g.draw();
  }
  let last = performance.now();
  let feedLanded = () => false, feedJobs = () => {}; /* set by the feed code: true once the feed sits exactly on a post (no finger down) */
  function frame(t) {
    const dt = clamp((t - last) / 1000, 0.001, 0.05); last = t; /* never zero or negative (physics divides by it): pagerLanded() sets `last` to now, which can be after this frame's timestamp */
    const idle = feedLanded(); /* games hold still while the feed moves */
    if (idle) feedJobs();
    const g = games[cur];
    if (g && g.w && !paused && idle) { SK = g.sk || SKINS.comic; GM = g; if (g.tick) g.tick(dt); g.draw(); }
    if (window.__mpTick) window.__mpTick(dt, g, paused);
    requestAnimationFrame(frame);
  }

