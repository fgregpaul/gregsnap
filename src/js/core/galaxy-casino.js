  /* ===== Galaxy Casino: the crate sheet gets tabs for table games played with galaxies ===== */
  (() => {
    const crateEl = $('crate'), body = $('paneCrate'); if (!crateEl || !body) return;
    const ttl = crateEl.querySelector('header > span'); if (ttl) ttl.textContent = 'Galaxy Casino';
    const st = document.createElement('style');
    st.textContent = '.ctabs{display:flex;flex-wrap:wrap;gap:5px;padding:8px 10px 6px;scrollbar-width:none;flex:none;border-bottom:1px solid rgba(242,246,241,.08)}.ctabs::-webkit-scrollbar{display:none}' +
      '.ctabs button{flex:none;border:0;border-radius:999px;padding:5px 10px;background:rgba(242,246,241,.09);color:var(--paper);font:600 11px var(--body);cursor:pointer}.ctabs button.on{background:var(--yellow);color:var(--ink)}.ctabs button:focus-visible{outline:2px solid var(--yellow);outline-offset:2px}' +
      '.crate.big{height:92%;max-height:92%}.cgame{flex:1 1 auto;min-height:0;position:relative;margin:6px 8px calc(8px + var(--sab,0px));border-radius:14px;overflow:hidden}.cgame canvas{display:block;width:100%;height:100%;touch-action:none;-webkit-user-select:none;user-select:none}' +
      '.cbal{flex:none;display:flex;justify-content:space-between;align-items:center;padding:6px 16px 0;font:500 11px var(--mono);color:var(--muted)}.cbal b{color:var(--paper);font:800 15px var(--display)}';
    document.head.appendChild(st);
    const GAMES = [['crate', 'Crate'], ['bj', 'Blackjack'], ['holdem', "Hold'em"], ['roul', 'Roulette'], ['slots', 'Slots'], ['crash', 'Crash'], ['mines', 'Mines'], ['cluck', 'Cluck Cross']];
    const tabs = document.createElement('div'); tabs.className = 'ctabs'; tabs.setAttribute('role', 'tablist');
    tabs.innerHTML = GAMES.map(([k, n], i) => '<button type="button" role="tab" data-tab="' + k + '"' + (i ? '' : ' class="on" aria-selected="true"') + '>' + n + '</button>').join('');
    crateEl.insertBefore(tabs, body);
    const bal = document.createElement('div'); bal.className = 'cbal'; bal.hidden = true; bal.innerHTML = '<span>YOUR GALAXIES</span><b id="cbalN">0</b>'; crateEl.insertBefore(bal, body);
    const gp = document.createElement('div'); gp.className = 'cgame'; gp.hidden = true; crateEl.appendChild(gp);
    const MK = { bj: [makeBlackjack, 'bjred'], holdem: [makeHoldem, 'pokerroom'], roul: [makeRoulette, 'roulette'], slots: [makeSlots, 'slotneon'], crash: [makeCrash, 'crashnight'], mines: [makeMines, 'minefield'], cluck: [makeCluck, 'cluckroad'] };
    const inst = {}; let active = null, lastT = 0; if (window.__gs) window.__gs.casino = { inst, setGal: n => { gal = n; setGal(); } };
    const build = k => { const s = SKINS[MK[k][1]], g = MK[k][0](s); g.noInset = true; g.casino = true; g.sk = s;
      Object.defineProperty(g, 'chips', { get: () => gal, set: v => { gal = Math.max(0, Math.round(v)); setGal(); }, configurable: true });
      if (k === 'holdem') g.how = "Buy in for 200 galaxies and play no-limit Hold'em against Vic (tight), Dee (calls anything) and Moe (bluffs). Cash out between hands.";
      try { loadFonts(s); } catch (_) {} const cv = document.createElement('canvas'); cv.setAttribute('aria-label', k + ' game'); gp.appendChild(cv); mount(cv, g); if (g.bind) g.bind(cv); g.cv = cv; inst[k] = g; return g; };
    const cbalN = document.getElementById('cbalN'); let shown = null; const upd = () => { if (cbalN && gal !== shown) { shown = gal; cbalN.textContent = fmtN(gal); } }; /* only touch the DOM when the balance changes */
    tabs.addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (!b) return; tabs.querySelectorAll('button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); });
      const k = b.dataset.tab; if (k === 'crate') { body.hidden = false; gp.hidden = true; bal.hidden = true; active = null; crateEl.classList.remove('big'); return; }
      body.hidden = true; gp.hidden = false; bal.hidden = false; crateEl.classList.add('big'); Object.values(inst).forEach(g => { g.cv.style.display = 'none'; });
      requestAnimationFrame(() => { const g = inst[k] || build(k); g.cv.style.display = 'block'; active = g; if (g.enter && !g.entered) { g.entered = true; } }); });
    window.__toCrate = () => setTimeout(() => { const b = tabs.querySelector('button[data-tab="crate"]'); if (b) b.click(); }, 900);
    const loop = t => { const dt = Math.min(0.05, ((t - lastT) / 1000) || 0.016); lastT = t; upd();
      if (active && crateEl.classList.contains('open') && active.w) { SK = active.sk; GM = active; try { if (active.tick) active.tick(dt); active.draw(); } catch (err) { console.error(err); } }
      requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  })();

