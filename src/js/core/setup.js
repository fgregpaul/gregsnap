  const SOLO = document.documentElement.classList.contains('solo');
  const inAppSolo = () => { try { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; } catch (_) { return false; } };
  const TAU = Math.PI * 2;
  /* very short play areas (phones held sideways) can make some games ask for negative circle sizes, which throws and used
     to stop the whole app loading: clamp them to 0 instead */
  (() => { try { const P = CanvasRenderingContext2D.prototype, A = P.arc, E = P.ellipse, RR = P.roundRect;
    P.arc = function (x, y, r, ...k) { return A.call(this, x, y, r > 0 ? r : 0, ...k); };
    P.ellipse = function (x, y, rx, ry, ...k) { return E.call(this, x, y, rx > 0 ? rx : 0, ry > 0 ? ry : 0, ...k); };
    if (RR) P.roundRect = function (x, y, w, h, r) { if (typeof r === 'number' && !(r >= 0)) r = 0; else if (Array.isArray(r)) r = r.map(v => typeof v === 'number' && !(v >= 0) ? 0 : v); return RR.call(this, x, y, w, h, r); };
  } catch (_) {} })();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const fmt = n => n >= 1e12 ? (n / 1e12).toFixed(2) + 'T' : n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(Math.round(n));
  const shuf = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; };
  const DISPLAY = 'D', MONO = 'M';
  const lum = h => { const n = parseInt(h.slice(1), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  const onC = h => (typeof h === 'string' && h[0] === '#' && h.length === 7) ? (lum(h) > 0.6 ? '#111111' : '#ffffff') : '#111111';
  const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

