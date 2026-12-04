  /* ===== stage 4a: worm (slither), blobs (agar), hole, quest (dungeon) ===== */
  const worldFrame = (c, g, cx, cy, z, fn) => {
    c.save(); c.beginPath(); c.rect(-g.ox, -g.oy, g.W, g.H); c.clip();
    c.translate(g.w / 2, g.h / 2); c.scale(z, z); c.translate(-cx, -cy);
    fn(); c.restore();
  };
  const worldGrid = (c, g, cx, cy, z, step, col) => {
    const x0 = cx - g.W / 2 / z - 80, x1 = cx + g.W / 2 / z + 80, y0 = cy - g.H / 2 / z - 80, y1 = cy + g.H / 2 / z + 80;
    c.strokeStyle = col; c.lineWidth = 1 / z * 1.2; c.beginPath();
    for (let x = Math.floor(x0 / step) * step; x <= x1; x += step) { c.moveTo(x, y0); c.lineTo(x, y1); }
    for (let y = Math.floor(y0 / step) * step; y <= y1; y += step) { c.moveTo(x0, y); c.lineTo(x1, y); }
    c.stroke();
  };
  const pointerAim = (g, cv) => {
    g.ptr = null;
    const at = e => { const r = cv.getBoundingClientRect(); g.ptr = { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', e => { if (g.kick()) return; g.down = true; at(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
    cv.addEventListener('pointermove', e => { if (g.down || e.pointerType === 'mouse') at(e); });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { g.down = false; }));
  };

