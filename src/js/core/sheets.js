  /* sheets */
  const $ = id => document.getElementById(id);
  const sheet = $('sheet'), scrim = $('scrim'), crate = $('crate'), dsheet = $('dsheet'), ssheet = $('ssheet'), gift = $('gift');
  const sheets = [sheet, crate, dsheet, ssheet];
  const closeAll = () => { sheets.forEach(x => x.classList.remove('open')); scrim.hidden = true; paused = false; };
  const showSheet = el => { sheets.forEach(x => { if (x !== el) x.classList.remove('open'); }); scrim.hidden = false; el.classList.add('open'); paused = true; };
  scrim.addEventListener('click', closeAll);
  document.querySelectorAll('[data-closeall]').forEach(b => b.addEventListener('click', closeAll));
  const openSheet = i => {
    const s = SLIDES[i];
    $('sheetTitle').textContent = fmt(s.comments) + ' comments';
    const AVC = ['#ffd23f', '#7de3ff', '#ff9db0', '#a5f08a', '#c9a6ff', '#ffb27a', '#8fd0b8'];
    $('sheetList').innerHTML = s.cm.map((c, k) => '<li><span class="ca" style="background:' + AVC[(c[0].charCodeAt(0) + c[0].length * 3) % 7] + '">' + c[0].replace(/^[^a-z]*/i, '').charAt(0).toUpperCase() + '</span><div class="u">@' + c[0] + '</div><button type="button" class="lk' + (c[3] ? ' on' : '') + '" data-k="' + k + '" aria-label="Like comment"><b>' + (c[3] ? '♥' : '♡') + '</b><span>' + fmt(c[2]) + '</span></button><div class="t">' + c[1] + '</div></li>').join('');
    $('sheetList').onclick = e => { const b = e.target.closest('.lk'); if (!b) return; const c = s.cm[+b.dataset.k]; c[3] = !c[3]; c[2] += c[3] ? 1 : -1; b.classList.toggle('on', c[3]); b.firstChild.textContent = c[3] ? '♥' : '♡'; b.lastChild.textContent = fmt(c[2]); };
    $('sheetList').scrollTop = 0;
    showSheet(sheet);
  };

  /* galaxy crate */
  const fmtN = n => Math.round(n).toLocaleString('en-US');
  const fmtC = n => n >= 1e9 ? (n / 1e9).toFixed(n < 1e10 ? 2 : 1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(n < 1e7 ? 2 : 1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(n < 1e5 ? 1 : 0) + 'K' : fmtN(n);
  ['galIcon', 'balIcon', 'dBalIcon', 'giftIcon'].forEach(id => { $(id).innerHTML = SWIRL; });
  const ITEMS = [
    { id: 'none', n: 0, p: 0.525, c: '#6b7f95' },
    { id: 'neg', n: -10, p: 0.01, c: '#ff4040' },
    { id: 'g1', n: 1, p: 0.20, c: '#4b8bff' },
    { id: 'g5', n: 5, p: 0.12, c: '#8a5cff' },
    { id: 'g25', n: 25, p: 0.09, c: '#d24dff' },
    { id: 'g100', n: 100, p: 0.04, c: '#ff4d6a' },
    { id: 'g1k', n: 1000, p: 0.0125, c: '#ffcc33' },
    { id: 'g10k', n: 10000, p: 0.0025, c: '#ffcc33' }
  ];
  const vis = ITEMS.map(it => it.n < 0 ? 0 : Math.pow(it.p, 0.55)), vsum = vis.reduce((a, b) => a + b, 0);
  const visRoll = () => { let r = Math.random() * vsum; for (let i = 0; i < ITEMS.length; i++) { r -= vis[i]; if (r <= 0) return ITEMS[i]; } return ITEMS[0]; };
  const roll = () => { let r = Math.random(); for (const it of ITEMS) { r -= it.p; if (r <= 0) return it; } return ITEMS[0]; };
  const itemHTML = it => it.n < 0
    ? '<div class="it neg" style="--c:' + it.c + '">' + SWIRL + '<b>' + it.n + '</b><small>GALAXIES</small></div>'
    : it.n
    ? '<div class="it' + (it.id === 'g10k' ? ' rb' : '') + '" style="--c:' + it.c + '">' + SWIRL + '<b>' + fmtN(it.n) + '</b><small>' + (it.n === 1 ? 'GALAXY' : 'GALAXIES') + '</small></div>'
    : '<div class="it none" style="--c:' + it.c + '">' + SWIRL + '<b>NOT<br>GALAXY</b></div>';

  let galCheat = false; try { galCheat = localStorage.getItem('gregsnap_galcheat_v1') === '1'; } catch (_) {}
  let galTaps = 0, galTapT = 0;
  let gal = 0, opened = 0, spinning = false, rig = null, soundOn = true, ac = null, amtSel = 10, giftT = 0, dTarget = 0;
  const galn = $('galn'), balN = $('balN'), dBal = $('dBal');
  const strip = $('strip'), reel = $('reel'), result = $('result'), openBtn = $('openBtn');
  const PITCH = 94, WINIDX = 46, TOTAL = 58;
  const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* desktop volume slider (#volW): 0-100, saved in gregsnap_volume_v1; the speaker button mutes/unmutes */
  const VOL = { v: 80, mute: false, node: null, mus: 0, mnode: null, onMus: null,
    apply() { const g = this.mute ? 0 : (this.v / 100) * (this.v / 100), gm = this.mute ? 0 : (this.mus / 100) * (this.mus / 100);
      [[this.node, g], [this.mnode, gm]].forEach(([n, v]) => { if (n) try { n.gain.setTargetAtTime(v, ac.currentTime, 0.02); } catch (_) { n.gain.value = v; } });
      const mr = document.getElementById('musR'); if (mr) mr.value = this.mus; if (this.mus > 0) this.lastMus = this.mus; if (this.onMus) this.onMus(this.mus > 0);
      const w = document.getElementById('volW'), r = document.getElementById('volR'), b = document.getElementById('volB');
      if (w) { const off = this.mute || (this.v === 0 && this.mus === 0); w.classList.toggle('off', off); w.classList.toggle('lo', !off && this.v < 50); }
      if (r) { r.value = this.v; r.style.background = ''; } if (b) b.setAttribute('aria-label', this.mute ? 'Unmute' : 'Mute');
      try { localStorage.setItem('gregsnap_volume_v1', JSON.stringify({ v: this.v, m: this.mute, mu: this.mus })); } catch (_) {} } };
  try { const o = JSON.parse(localStorage.getItem('gregsnap_volume_v1') || 'null'); if (o) { VOL.v = Math.max(0, Math.min(100, +o.v || 0)); VOL.mute = !!o.m; VOL.mus = Math.max(0, Math.min(100, +o.mu || 0)); } } catch (_) {}
  {
    const r = document.getElementById('volR'), b = document.getElementById('volB');
    if (r) {
      r.addEventListener('input', () => { VOL.v = +r.value; VOL.mute = false; VOL.apply(); });
      ['keydown', 'keyup'].forEach(t => r.addEventListener(t, e => e.stopPropagation()));
      r.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); VOL.v = Math.max(0, Math.min(100, VOL.v + (e.deltaY < 0 ? 5 : -5))); VOL.mute = false; VOL.apply(); }, { passive: false });
    }
    const mr = document.getElementById('musR');
    if (mr) {
      mr.addEventListener('input', () => { VOL.mus = +mr.value; VOL.mute = false; unlockAudio(); VOL.apply(); });
      ['keydown', 'keyup'].forEach(t => mr.addEventListener(t, e => e.stopPropagation()));
      mr.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); VOL.mus = Math.max(0, Math.min(100, VOL.mus + (e.deltaY < 0 ? 5 : -5))); VOL.mute = false; VOL.apply(); }, { passive: false });
      mr.addEventListener('change', () => { mr.blur(); const f = document.getElementById('feed'); if (f) f.focus({ preventScroll: true }); });
    }
    if (b) b.addEventListener('click', () => { if (VOL.v === 0 && VOL.mus === 0) { VOL.v = 50; VOL.mute = false; } else VOL.mute = !VOL.mute; VOL.apply(); const f = document.getElementById('feed'); if (f) f.focus({ preventScroll: true }); });
    if (r) r.addEventListener('change', () => { r.blur(); const f = document.getElementById('feed'); if (f) f.focus({ preventScroll: true }); });
    VOL.apply();
  }
  window.__gsVol = VOL;
  function unlockAudio() {
    try {
      if (!ac) {
        if (navigator.audioSession) navigator.audioSession.type = 'playback';
        ac = new (window.AudioContext || window.webkitAudioContext)();
        /* master volume: every sound in the app connects to ac.destination, so point that at one gain node */
        try { const real = ac.destination, mg = ac.createGain(), mu = ac.createGain(); mg.connect(real); mu.connect(real); VOL.realDest = real; Object.defineProperty(ac, 'destination', { value: mg, configurable: true }); VOL.node = mg; VOL.mnode = mu; VOL.apply(); } catch (_) {}
        const b = ac.createBuffer(1, 1, 22050), src = ac.createBufferSource();
        src.buffer = b; src.connect(ac.destination); src.start(0);
      }
      if (ac.state !== 'running' && performance.now() - (unlockAudio.t || -1e9) > 1500) { unlockAudio.t = performance.now(); ac.resume(); } /* not on every touch: a resume per swipe can stall the frame you let go on */
    } catch (_) {}
  }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(t => document.addEventListener(t, unlockAudio, { capture: true, passive: true }));
  const beep = (f, d, v, type) => {
    if (!soundOn) return;
    unlockAudio();
    if (!ac) return;
    try {
      const o = ac.createOscillator(), gn = ac.createGain();
      o.type = type || 'square'; o.frequency.value = f; gn.gain.value = v || 0.07;
      o.connect(gn); gn.connect(ac.destination);
      const t = ac.currentTime; gn.gain.exponentialRampToValueAtTime(0.0001, t + d); o.start(t); o.stop(t + d);
    } catch (_) {}
  };
  /* ethereal crate sounds: soft sine bells through a long shimmering reverb */
  let ethBus = null;
  const ethInit = () => {
    if (!soundOn) return false; unlockAudio(); if (!ac) return false;
    if (ethBus) return true;
    try {
      const sr = ac.sampleRate, len = Math.floor(sr * 3.6), ir = ac.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) { const t = i / len; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.6) * (i < sr * 0.02 ? i / (sr * 0.02) : 1); } }
      const verb = ac.createConvolver(); verb.buffer = ir;
      const tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 4200; tone.Q.value = 0.3;
      const dry = ac.createGain(); dry.gain.value = 0.55; const wet = ac.createGain(); wet.gain.value = 0.9;
      const out = ac.createGain(); out.gain.value = 2.2;
      tone.connect(dry); tone.connect(verb); verb.connect(wet); dry.connect(out); wet.connect(out); out.connect(ac.destination);
      ethBus = tone; return true;
    } catch (_) { return false; }
  };
  const ethNote = (f, d, v, when, atk) => {
    if (!ethInit()) return;
    try {
      const t = (when || 0) + ac.currentTime, g = ac.createGain(), a = atk || 0.012;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(ethBus);
      [[1, 1], [1.0035, 0.5], [2.0, 0.18], [3.01, 0.05]].forEach(([m, k]) => { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine'; o.frequency.value = f * m; og.gain.value = k; o.connect(og); og.connect(g); o.start(t); o.stop(t + a + d + 0.05); });
    } catch (_) {}
  };
  const ethAir = (d, v) => {
    if (!ethInit()) return;
    try {
      const t = ac.currentTime, n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(3200, t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); g.connect(ethBus); s.start(t); s.stop(t + d);
    } catch (_) {}
  };
  const ETH_SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
  const ethF = (st) => 523.25 * Math.pow(2, st / 12);
  const ethTick = idx => ethNote(ethF(ETH_SCALE[idx % 7] + 12), 0.5, 0.028);
  const ethStart = () => { ethAir(1.4, 0.035); [0, 7, 16].forEach((s, i) => ethNote(ethF(s - 12), 2.2, 0.03, i * 0.04, 0.5)); };
  const ethWin = n => {
    const big = n >= 1000, mid = n >= 25, arp = big ? [0, 4, 7, 12, 16, 19, 24, 28] : mid ? [0, 4, 7, 12, 16] : [0, 7, 12];
    [-12, -5, 4].forEach(s => ethNote(ethF(s), big ? 4.5 : 3.2, 0.04, 0, 0.35));
    arp.forEach((s, i) => ethNote(ethF(s), 2.4, 0.06 - i * 0.003, i * (big ? 0.11 : 0.13)));
    if (big) { ethAir(2.4, 0.05); [24, 28, 31, 36].forEach((s, i) => ethNote(ethF(s), 2.8, 0.025, 1.0 + i * 0.16)); }
  };
  const ethLose = () => { ethNote(ethF(-5), 1.6, 0.045, 0, 0.03); ethNote(ethF(-9), 2.2, 0.04, 0.22, 0.03); };
  /* the very sad one: a slow, sinking sad-trombone in soft sines, drowning in reverb */
  const ethSad = () => {
    if (!ethInit()) return;
    try {
      const notes = [[-14, 0, 0.62], [-15, 0.68, 0.62], [-16, 1.36, 0.62], [-17, 2.04, 2.6]];
      notes.forEach(([st, w, d], k) => {
        const t = ac.currentTime + w, f = ethF(st), last = k === 3, g = ac.createGain(), lp = ac.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.linearRampToValueAtTime(last ? 380 : 700, t + d);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.11, t + 0.09); g.gain.setValueAtTime(0.1, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        lp.connect(g); g.connect(ethBus);
        const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = last ? 5.2 : 4.6; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * (last ? 0.022 : 0.01), t + d * 0.5); vib.connect(vg); vib.start(t); vib.stop(t + d + 0.05);
        [['sine', 1, 1], ['triangle', 1.002, 0.45], ['sine', 0.5, 0.35]].forEach(([ty, m, kk]) => {
          const o = ac.createOscillator(), og = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f * m, t);
          o.frequency.linearRampToValueAtTime(f * m * (last ? 0.9 : 0.985), t + d); vg.connect(o.frequency); og.gain.value = kk; o.connect(og); og.connect(lp); o.start(t); o.stop(t + d + 0.05);
        });
      });
      ethNote(ethF(-29), 4.2, 0.05, 2.04, 0.6);
    } catch (_) {}
  };

  const winSound = n => { const notes = n >= 1000 ? [523, 659, 784, 1047, 1319, 1568] : n >= 25 ? [523, 659, 784, 1047] : [523, 784]; ethWin(n); };
  $('snd').addEventListener('click', () => {
    soundOn = !soundOn; const b = $('snd');
    b.textContent = soundOn ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', String(soundOn));
    if (soundOn) ethNote(ethF(7), 1.2, 0.05);
  });

  function setGal() { const s = fmtN(gal); galn.textContent = fmtC(gal); balN.textContent = s; dBal.textContent = s; refreshDonate(); }
  function addGal(n) {
    const from = gal; gal += n; const to = gal, t0 = performance.now(), d = 900;
    const stepc = now => {
      const k = Math.min(1, (now - t0) / d), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      galn.textContent = fmtC(v); balN.textContent = fmtN(v);
      if (k < 1) requestAnimationFrame(stepc); else setGal();
    };
    requestAnimationFrame(stepc);
  }
  const setScroll = px => { strip.style.transform = 'translateX(' + (-px) + 'px)'; };
  strip.innerHTML = Array.from({ length: 30 }, () => itemHTML(visRoll())).join('');
  setScroll(0);

  function spin() {
    if (spinning) return;
    spinning = true; openBtn.disabled = true; result.classList.remove('rb'); result.textContent = ''; result.style.color = '';
    const win = rig || (galCheat ? ITEMS.find(it => it.id === 'g10k') : roll()); rig = null;
    const items = [];
    for (let i = 0; i < TOTAL; i++) items.push(i === WINIDX ? win : visRoll());
    strip.innerHTML = items.map(itemHTML).join('');
    const vw = reel.clientWidth || 320, s0 = PITCH * 1.2, sf = WINIDX * PITCH + 44 + rand(-34, 34) - vw / 2;
    const dur = reduced() ? 2200 : 6500, t0 = performance.now();
    let last = Math.floor((s0 + vw / 2) / PITCH);
    setScroll(s0); ethStart();
    const step = now => {
      const t = Math.min(1, (now - t0) / dur), sc = s0 + (sf - s0) * (1 - Math.pow(1 - t, 5));
      setScroll(sc);
      const idx = Math.floor((sc + vw / 2) / PITCH);
      if (idx !== last) { last = idx; ethTick(idx); }
      if (t < 1) requestAnimationFrame(step); else landed(win);
    };
    requestAnimationFrame(step);
  }
  function landed(win) {
    const kids = strip.children;
    for (let i = 0; i < kids.length; i++) kids[i].classList.add(i === WINIDX ? 'win' : 'dim');
    spinning = false; openBtn.disabled = false; opened++; $('openedN').textContent = opened;
    result.classList.toggle('rb', win.id === 'g10k');
    if (win.n < 0) { const take = Math.min(gal, -win.n); result.textContent = pick(['-10 GALAXIES. The crate took them back.', '-10 GALAXIES. The crate is not fine.', '-10 GALAXIES. That should not be possible.']); result.style.color = win.c; if (take) addGal(-take); ethSad(); }
    else if (win.n) { result.textContent = '+' + fmtN(win.n) + (win.n === 1 ? ' GALAXY' : ' GALAXIES'); result.style.color = win.c; addGal(win.n); winSound(win.n); }
    else { result.textContent = pick(['NOT GALAXY. Open another.', 'NOT GALAXY. So close.', 'NOT GALAXY. The crate is fine.']); result.style.color = 'var(--muted)'; ethLose(); }
  }
  openBtn.addEventListener('click', spin);
  /* secret: tap the galaxy icon in the crate 10 times and every crate gives 10,000 (10 more taps turns it off) */
  const balIc = $('balIcon'); balIc.style.cssText += ';padding:8px;margin:-8px;cursor:default;-webkit-tap-highlight-color:transparent';
  balIc.addEventListener('click', () => {
    const now = performance.now(); galTaps = now - galTapT > 2000 ? 1 : galTaps + 1; galTapT = now;
    if (galTaps >= 10) {
      galTaps = 0; galCheat = !galCheat; try { localStorage.setItem('gregsnap_galcheat_v1', galCheat ? '1' : '0'); } catch (_) {}
      ethNote(ethF(galCheat ? 12 : -5), 0.9, 0.05);
    }
  });
  $('galchip').addEventListener('click', () => showSheet(crate));
  function rigKey(e) {
    if (!crate.classList.contains('open')) return;
    const m = { KeyJ: 'g10k', KeyK: 'g10k', KeyH: 'g100', KeyL: 'g25', KeyN: 'none', KeyM: 'neg' }[e.code];
    if (m) rig = ITEMS.find(it => it.id === m);
  }

  /* donate to the maker of the game */
  const amtVal = () => amtSel === 'all' ? gal : amtSel;
  function openDonate(i) {
    dTarget = i; const s = SLIDES[i];
    if (s.recv == null) s.recv = Math.round(rand(2e6, 4e9));
    $('dName').textContent = '@' + s.handle;
    const av = $('dAv'); av.textContent = s.handle[0].toUpperCase(); av.style.background = s.av;
    refreshDonate(); showSheet(dsheet);
  }
  function refreshDonate() {
    const s = SLIDES[dTarget], a = amtVal();
    if (s.recv == null) s.recv = Math.round(rand(2e6, 4e9));
    $('dGame').textContent = 'made ' + s.title + ' · ' + fmtN(s.recv) + ' galaxies received';
    const btn = $('donateBtn');
    btn.textContent = 'DONATE ' + fmtN(a) + (a === 1 ? ' GALAXY' : ' GALAXIES');
    btn.disabled = a <= 0 || a > gal;
    $('dHint').textContent = gal <= 0 ? 'You have no galaxies yet.' : a > gal ? 'Not enough galaxies for that amount.' : '';
    $('getMore').hidden = !(a <= 0 || a > gal);
  }
  document.querySelectorAll('#amts button').forEach(b => b.addEventListener('click', () => {
    amtSel = b.dataset.amt === 'all' ? 'all' : +b.dataset.amt;
    document.querySelectorAll('#amts button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    refreshDonate();
  }));
  function showGift(amt, name) {
    $('giftTitle').textContent = 'GALAXY ×' + fmtN(amt); $('giftSub').textContent = 'sent to ' + name;
    gift.hidden = true; void gift.offsetWidth; gift.hidden = false;
    clearTimeout(giftT); giftT = setTimeout(() => { gift.hidden = true; }, 2800);
    [0, 4, 7, 12].forEach((s, i) => ethNote(ethF(s), 1.8, 0.05, i * 0.12));
  }
  $('donateBtn').addEventListener('click', () => {
    const a = amtVal(), s = SLIDES[dTarget];
    if (a <= 0 || a > gal) return;
    gal -= a; s.recv += a; setGal();
    $('dHint').textContent = '@' + s.handle + ' says thank you.';
    showGift(a, '@' + s.handle);
  });
  $('getMore').addEventListener('click', () => showSheet(crate));

  /* share */
  let shareLink = 'https://gregsnap.com';
  function openShare(i) {
    const s = SLIDES[i], path = 'gregsnap.com/' + linkOf(s);
    shareLink = 'https://' + path;
    $('sTitle').textContent = 'Send ' + s.title + ' to a friend';
    $('shareUrl').value = 'i just played ' + s.title + ' and got a lot of Dopamine you should try it at ' + path;
    $('openSite').href = shareLink; $('openSite').textContent = 'Open ' + path;
    $('nativeShare').hidden = !navigator.share;
    $('copyBtn').textContent = 'Copy'; showSheet(ssheet);
  }
  $('nativeShare').addEventListener('click', () => {
    const msg = $('shareUrl').value;
    try { navigator.share({ text: msg }).catch(() => {}); } catch (_) {}
  });
  $('copyBtn').addEventListener('click', () => {
    const url = $('shareUrl'), btn = $('copyBtn');
    const done = ok => { btn.textContent = ok ? 'Copied' : 'Text selected'; setTimeout(() => { btn.textContent = 'Copy'; }, 1800); };
    const fallback = () => { url.focus(); url.select(); url.setSelectionRange(0, 999); let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} done(ok); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url.value).then(() => done(true), fallback); else fallback();
  });
  setGal();

  document.getElementById('phone').addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const slide = b.closest('.slide'); const i = slide ? +slide.dataset.i : cur; const s = SLIDES[i];
    const act = b.dataset.act;
    const pulse = () => { b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); };
    if (act === 'like') { s.liked = !s.liked; s.likes += s.liked ? 69e6 : -69e6; b.classList.toggle('on', s.liked); b.querySelector('.n').textContent = fmt(s.likes); pulse(); }
    else if (act === 'share') { s.shares += 21e6; b.querySelector('.n').textContent = fmt(s.shares); pulse(); openShare(i); }
    else if (act === 'donate') openDonate(i);
    else if (act === 'save') { const on = FAV.toggle(s); b.classList.toggle('on', on); b.setAttribute('aria-label', on ? 'Saved' : 'Save game'); b.querySelector('.n').textContent = fmt(s.saves + (on ? 6.9e6 : 0)); pulse(); }
    else if (act === 'comment') openSheet(i);
    else if (act === 'next') go(1);
    else if (act === 'follow') { const on = b.classList.toggle('on'); b.textContent = on ? 'Following' : 'Follow'; }
  });

  addEventListener('keydown', e => {
    if (paused) { if (e.code === 'Escape') closeAll(); else rigKey(e); return; }
    if (e.code === 'Escape') closeAll();
    else if (e.code === 'PageDown') { e.preventDefault(); go(1); }
    else if (e.code === 'PageUp') { e.preventDefault(); go(-1); }
    else if (games[cur] && games[cur].key && games[cur].key(wasd(games[cur], e))) { e.preventDefault(); }
    else if (e.code === 'Space') { const g = games[cur]; if (g && g.tap) { e.preventDefault(); g.tap(); } }
    else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { const g = games[cur]; if (g && g.swipe) { e.preventDefault(); g.swipe(e.code === 'ArrowRight' ? 1 : -1); } }
    else if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) { const b = document.getElementById('volB'); if (b) b.click(); }
    else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { const g = games[cur]; e.preventDefault(); if (!(g && g.key && /Arrow(Up|Down)/.test(g.__ksrc || (g.__ksrc = String(g.key))))) go(e.code === 'ArrowDown' ? 1 : -1); }
  });

  /* live user counter */
  let users = 4812330119;
  const onl = document.getElementById('online');
  setInterval(() => { users += Math.floor(rand(200, 900)); if (feedLanded() && !document.hidden) onl.textContent = users.toLocaleString('en-US'); }, 140);

  feed.focus({ preventScroll: true });
  requestAnimationFrame(frame);


