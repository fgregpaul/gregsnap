  /* ===== search ===== */
  (function () {
    const st = document.createElement('style');
    st.textContent = '#sbtn{position:relative;flex:none;margin-left:auto;margin-right:8px;z-index:30;width:30px;height:30px;border-radius:50%;border:0;display:grid;place-items:center;background:var(--hdc,#fff);color:var(--hdi,#111);transition:background-color .3s,color .3s;cursor:pointer;pointer-events:auto;padding:0}#sbtn svg{width:16px;height:16px}' +
      '#sov{position:absolute;inset:0;z-index:60;background:rgba(10,10,14,.92);backdrop-filter:blur(10px);display:none;flex-direction:column;padding:calc(16px + var(--sat,0px)) 16px var(--sab,0px);color:#fff}#sov.on{display:flex}' +
      '#sov .sr{display:flex;gap:8px;align-items:center}#sin{flex:1;min-width:0;height:42px;border-radius:21px;border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font:500 16px system-ui,sans-serif;padding:0 16px;outline:none}#sin:focus{border-color:#fff}' +
      '#sx{border:0;background:none;color:#fff;font:600 14px system-ui,sans-serif;padding:8px;cursor:pointer}#sl{flex:1;overflow:auto;margin:12px -16px 0;padding:0 16px 24px}' +
      '#sl button{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid rgba(255,255,255,.1);color:#fff;padding:11px 2px;cursor:pointer}#sl b{display:block;font:700 16px system-ui,sans-serif}#sl span{display:block;font:400 12px system-ui,sans-serif;opacity:.65;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#sl p{opacity:.6;font:400 14px system-ui,sans-serif;padding:20px 2px}';
    st.textContent += '#sl h4{margin:14px 2px 4px;font:700 12px system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;opacity:.55}#sl button.fav{display:flex;align-items:center;gap:8px}#sl button.fav b{flex:1;color:#ffc93c}#sl button.fav i{font-style:normal;opacity:.5;padding:4px 8px;font-size:13px}#sl button.fav i:hover{opacity:1}';
    document.head.appendChild(st);
    const btn = document.createElement('button'); btn.id = 'sbtn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Search games');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
    const ov = document.createElement('div'); ov.id = 'sov';
    ov.innerHTML = '<div class="sr"><input id="sin" type="search" placeholder="Search games" autocomplete="off" aria-label="Search games"><button id="sx" type="button">Cancel</button></div><div id="sl"></div>';
    { const top = document.querySelector('.top'), chip = document.getElementById('galchip'); if (top && chip) top.insertBefore(btn, chip); else phone.appendChild(btn); } phone.appendChild(ov);
    const inp = ov.querySelector('#sin'), list = ov.querySelector('#sl');
    const render = () => {
      const q = inp.value.trim().toLowerCase(), toks = q.split(/\s+/).filter(Boolean), rows = [];
      SLIDES.forEach((s, i) => { if (s === ESSAY) return; /* the essay is never in search */ const hay = (s.title + ' ' + s.tags + ' ' + s.desc + ' ' + s.handle).toLowerCase(); if (toks.every(t => hay.indexOf(t) >= 0)) rows.push([i, s, s.title.toLowerCase().indexOf(q) === 0 ? 0 : s.title.toLowerCase().indexOf(q) > 0 ? 1 : 2]); });
      rows.sort((a, b) => a[2] - b[2] || (a[1].title < b[1].title ? -1 : 1));
      list.innerHTML = '';
      if (!q && FAV.list.length) {
        const h = document.createElement('h4'); h.textContent = 'Saved'; list.appendChild(h);
        FAV.list.forEach(f => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'fav'; const t = document.createElement('b'); t.textContent = f.t; b.appendChild(t);
          const x = document.createElement('i'); x.textContent = '✕'; x.setAttribute('aria-label', 'Remove from saved'); x.setAttribute('role', 'button'); b.appendChild(x);
          b.addEventListener('click', ev => {
            if (ev.target === x) { FAV.list = FAV.list.filter(o => o !== f); FAV.save(); SLIDES.forEach(sl => { const sb = sl.el && sl.el.querySelector('.rbtn.sv'); if (sl && sb && linkOf(sl) === f.l) { sb.classList.remove('on'); sb.querySelector('.n').textContent = fmt(sl.saves || 0); } }); render(); return; }
            const k = SLIDES.findIndex(sl => sl !== ESSAY && linkOf(sl) === f.l);
            if (k >= 0) { close(); ensureAhead(k + 2); feed.scrollTo({ top: k * feed.clientHeight }); }
            else location.href = (webby ? '/' : location.pathname) + '?g=' + encodeURIComponent(f.l); /* a re-skinned game that isn't in this feed: reload with it first */
          });
          list.appendChild(b);
        });
        const h2 = document.createElement('h4'); h2.textContent = 'All games'; list.appendChild(h2);
      }
      if (!rows.length) { const p = document.createElement('p'); p.textContent = 'No games match "' + inp.value.trim() + '". Try a different word.'; list.appendChild(p); return; }
const grid = document.createElement('div'); grid.className = 'grid'; list.appendChild(grid);
      rows.forEach(r => { const S = r[1], k = S.sk, b = document.createElement('button'), t = document.createElement('b'), d = document.createElement('span'); b.type = 'button'; b.setAttribute('aria-label', S.title); b.style.cssText = '--b:linear-gradient(160deg,' + k.bg[0] + ',' + k.bg[1] + ');--f:' + k.fg + ';--p:' + (k.pal[0] === k.bg[0] ? k.pal[1] : k.pal[0]) + ';--q:' + k.pal[2] + ';--w:' + (k.tfw || 800) + ';--tt:' + (k.tcase || 'none'); b.style.setProperty('--ff', k.font); if (S.title.length > 14) t.style.fontSize = '14.5px'; t.textContent = S.title; d.textContent = fmt(S.likes) + ' likes'; b.append(document.createElement('i'), t, d); b.addEventListener('click', () => { close(); feed.scrollTo({ top: r[0] * feed.clientHeight }); }); grid.appendChild(b); });
    };
    const open = () => { ov.classList.add('on'); inp.value = ''; render(); if (window.matchMedia('(hover:hover)').matches) setTimeout(() => { try { inp.focus(); } catch (_) {} }, 50); };
    const close = () => { ov.classList.remove('on'); inp.blur(); list.innerHTML = ''; };
    btn.addEventListener('click', open); ov.querySelector('#sx').addEventListener('click', close); inp.addEventListener('input', render);
    ['keydown', 'keyup'].forEach(t => ov.addEventListener(t, e => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Escape') close(); }));
  })();

  { const u = document.getElementById('navUp'), d = document.getElementById('navDn'); if (u) u.addEventListener('click', () => go(-1)); if (d) d.addEventListener('click', () => go(1)); }
  /* desktop fullscreen */
  {
    const root = document.documentElement, fb = document.getElementById('navFs');
    const can = !!(root.requestFullscreen && document.fullscreenEnabled);
    root.classList.toggle('fsok', can);
    if (fb && can) {
      fb.addEventListener('click', () => {
        try { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch (_) {}
        feed.focus({ preventScroll: true });
      });
      document.addEventListener('fullscreenchange', () => {
        const keep = cur, on = !!document.fullscreenElement;
        root.classList.toggle('fs', on);
        fb.setAttribute('aria-label', on ? 'Exit fullscreen' : 'Fullscreen');
        const snap = () => { feed.scrollTo({ top: keep * feed.clientHeight }); };
        requestAnimationFrame(() => { snap(); requestAnimationFrame(snap); }); addEventListener('resize', () => requestAnimationFrame(snap), { once: true });
      });
    }
  }

  function wasd(g, e) { const M = { KeyW: 'ArrowUp', KeyA: 'ArrowLeft', KeyS: 'ArrowDown', KeyD: 'ArrowRight' }; if (!g || !g.key || !M[e.code]) return e; const src = g.__ksrc || (g.__ksrc = String(g.key)); if (!/Arrow(Left|Up|Right|Down)/.test(src) || /Key[WASD]/.test(src)) return e; return { code: M[e.code], key: M[e.code], type: e.type, repeat: e.repeat, shiftKey: e.shiftKey, preventDefault: () => e.preventDefault(), stopPropagation: () => e.stopPropagation() }; }
  addEventListener('keyup', e => { const g = games[cur]; if (g && g.key && !paused && /e\.type === 'keydown'/.test(String(g.key))) { if (g.key(wasd(g, e))) e.preventDefault(); } });


