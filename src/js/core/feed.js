  /* a game's "family": every Pong (Rally or a generated one) is family 'pong', all the 2048 / fruit-merge games are 'merge', etc.
     The feed never shows the same family twice within GAP posts, so you don't get two Pongs in a row. */
  const GAP = 8;
  const famOf = s => s === ESSAY ? 'essay' : (s.fam || s.kind || s.title);
  /* reorders slides so that no family repeats within `gap` posts (keeps the random order otherwise).
     `lock` = how many slides at the front must stay where they are (a game opened from a link). */
  function spreadFamilies(arr, gap, lock) {
    const out = arr.slice(0, lock || 0), rest = arr.slice(lock || 0);
    while (rest.length) {
      const recent = out.slice(-gap).map(famOf);
      let i = rest.findIndex(x => recent.indexOf(famOf(x)) < 0);
      /* near the end, place the families with the most games left first, so leftovers can still be spaced out */
      if (rest.length < gap * 5) {
        const cnt = {}; rest.forEach(x => { const f = famOf(x); cnt[f] = (cnt[f] || 0) + 1; });
        let best = 0; rest.forEach((x, k) => { const f = famOf(x); if (recent.indexOf(f) < 0 && cnt[f] > best) { best = cnt[f]; i = k; } });
      }
      if (i < 0) i = 0;
      out.push(rest.splice(i, 1)[0]);
    }
    arr.length = 0; out.forEach(x => arr.push(x));
  }

  /* the first screens of the feed are curated; after that every game gets a skin nobody used recently */
  const recentSk = [];
  const nextSkin = () => {
    const names = Object.keys(SKINS);
    const used = new Set(SLIDES.map(s => s.sk.name));
    let pool = names.filter(n => !used.has(n));
    if (!pool.length) pool = names.filter(n => recentSk.indexOf(n) < 0);
    const n = pick(pool); recentSk.push(n); if (recentSk.length > 6) recentSk.shift();
    return SKINS[n];
  };
  function genSlide(T, pk, title) {
    const sk = nextSkin(); pk = pk || pick(PACKS); T = T || pick(TEMPLATES);
    const goods = shuf(pk.goods).slice(0, 2), bads = shuf(pk.bads).slice(0, 2);
    title = title || pick(pk.adj) + ' ' + pick(T.suffix); const handle = rname();
    const game = T.make(sk, goods.concat(pk.goods.filter(x => goods.indexOf(x) < 0)).slice(0, 3), bads, pk); game.title = title;
    return {
      game, sk, title, handle, desc: T.blurb(goods, bads), tags: pick(pk.tags) + ' ' + pick(MORE),
      music: 'original sound - ' + handle, likes: rand(2e8, 9e9), comments: rand(1e7, 4e9), shares: rand(1e6, 9e8), cm: genComments(T.kind), kind: T.kind, fam: T.fam || T.kind, gen: true
    };
  }
  function ensureAhead(k) {
    if (SOLO) return;
    while (SLIDES.length <= k) {
      const recent = SLIDES.slice(-GAP).map(famOf);
      const fresh = TEMPLATES.filter(T => recent.indexOf(T.fam || T.kind) < 0);
      const s = SLIDES.indexOf(ESSAY) < 0 && Math.random() < 0.002 ? ESSAY : genSlide(pick(fresh.length ? fresh : TEMPLATES));
      SLIDES.push(s); buildSlide(s, SLIDES.length - 1);
    }
  }

    const SLIDES = [
    { game: wire, sk: wire.sk, title: 'Steady Greg', handle: 'steady.greg',
      desc: 'Do not touch the wire. Greg touched the wire. It cost him eleven quarters.', tags: '#steadyhands #zerotrust',
      music: 'nervous hands · Greg & The Interns', likes: 4.2e9, comments: 812e6, shares: 97e6,
      cm: [['intern.kyle', 'they made me play this for 14 hours as "user research"'], ['greg_ceo_real', '4.2B users. zero are bots. (all are bots)'], ['mom', 'is this the one you made in the dorm']] },
    { game: orbit, sk: orbit.sk, title: 'Gregbit', handle: 'orbit.greg',
      desc: 'Tap to switch lanes. The lanes are market sectors. The blocks are competitors.', tags: '#disruption #orbit',
      music: 'circles (monetized) · Greg', likes: 1.1e9, comments: 340e6, shares: 52e6,
      cm: [['vc_dave', 'i would put $40M in this without playing it'], ['intern.kyle', 'score 3. HR is asking questions'], ['greg_ceo_real', 'we are pre-revenue and post-everything']] },
    { game: raise, sk: raise.sk, title: 'Raise Round', handle: 'chad.capital',
      desc: 'Lock the term sheet in the green. Down rounds do not exist. (They do.)', tags: '#fundraising #synergy',
      music: 'ring the bell · Chad Capital', likes: 8.8e9, comments: 2.3e9, shares: 410e6,
      cm: [['chad.capital', 'i have never been wrong and i am currently wrong'], ['greg_ceo_real', 'valuation is a feeling and i feel great'], ['mom', 'your father says to take the offer']] },
    { game: swipe, sk: swipe.sk, title: 'Swipe Ideas', handle: 'pitch.greg',
      desc: 'Fund what sounds like the future. Pass on anything that works.', tags: '#pitchnight #swiperight',
      music: 'elevator pitch (extended) · Greg', likes: 3.4e9, comments: 960e6, shares: 120e6,
      cm: [['vc_dave', '"A bakery that sells bread" is the most disrespectful thing i have read'], ['intern.kyle', 'i pitched "profitable since day one" and they laughed me out'], ['greg_ceo_real', 'we passed on bread. bread is now a $2T company. we regret nothing']] },
    { game: servers, sk: servers.sk, title: 'Server Fire', handle: 'oncall.kyle',
      desc: 'Tap the overheating servers before Greg finds out.', tags: '#oncall #itsfine',
      music: 'this is fine (remix) · Kyle', likes: 2.7e9, comments: 1.4e9, shares: 88e6,
      cm: [['greg_ceo_real', 'who is kyle and why is he on call'], ['intern.kyle', 'i am kyle. i have been on call since 2019'], ['mom', 'is the website supposed to be on fire']] },
    { game: stack, sk: stack.sk, title: 'Stack the Interns', handle: 'hr.department',
      desc: 'Line them up. HR says this is not a pyramid.', tags: '#teamwork #notapyramid',
      music: 'synergy sounds · HR', likes: 5.1e9, comments: 730e6, shares: 240e6,
      cm: [['hr.department', 'this is not a pyramid. this is a growth-oriented structure'], ['intern.kyle', 'that one is Kyle'], ['vc_dave', 'how many interns can it hold. asking for fund III']] },
    { game: popup, sk: popup.sk, title: 'Dark Pattern', handle: 'growth.hacker',
      desc: 'Find the real X. Greg hid it. Greg is proud.', tags: '#growthhacking #retention',
      music: 'subscribe (unsubscribe is hard) · Growth Team', likes: 6.6e9, comments: 3.1e9, shares: 530e6,
      cm: [['growth.hacker', 'retention is up 400% because nobody can leave'], ['mom', 'i have been trying to close this since july'], ['intern.kyle', 'the real X is 6px. i measured. i was told to make it 5']] },
    { game: dash, sk: dash.sk, title: 'Greg Dash', handle: 'greg.paul',
      desc: 'Greg runs through the conference. Jump the lanyards. Never make eye contact.', tags: '#conferencelife #grindset',
      music: 'networking (sprint) · Greg', likes: 9.9e9, comments: 4.2e9, shares: 880e6,
      cm: [['greg.paul', 'same shirt. fourteen of them. one is always clean'], ['vc_dave', 'Greg please slow down i have a pitch'], ['intern.kyle', 'i was a lanyard. they promoted me to booth']] }
  ];
  const arm = off => {
    let d = '';
    for (let k = 0; k <= 40; k++) { const t = k / 40 * 4 * Math.PI, r = 1 + t * 0.74; d += (k ? 'L' : 'M') + (12 + r * Math.cos(t + off)).toFixed(1) + ' ' + (12 + r * Math.sin(t + off) * 0.92).toFixed(1); }
    return d;
  };
  const SWIRL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + arm(0) + arm(Math.PI) + '"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>';
  const ICON = {
    save: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2.5h12a1.5 1.5 0 0 1 1.5 1.5v17.4a.6.6 0 0 1-.95.5L12 17.3l-6.55 4.6a.6.6 0 0 1-.95-.5V4A1.5 1.5 0 0 1 6 2.5z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-8-4.9-9.7-10C1.1 7.600 3.200 4.500 6.400 4.500c2.100 0 3.900 1.200 5.600 3.400 1.700-2.200 3.500-3.400 5.600-3.400 3.200 0 5.300 3.100 4.100 6.500C20 16.100 12 21 12 21z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 3l8 7-8 7v-4.200c-5.500 0-9 1.800-11 6.200 1-6.500 4.500-11.200 11-12V3z"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>'
  };

  SLIDES.push(...NEW_SLIDES);
  const BASEK = ['wire', 'orbit', 'raise', 'swipe', 'servers', 'stack', 'popup', 'dash', 'snake', 'break', 'simon', 'hl', 'beat', 'sling'];
  SLIDES.forEach((s, i) => { s.cm = genComments(s.kind || BASEK[i]); s.fam = s.fam || s.kind || BASEK[i]; });
  /* one re-skinned game of every generated type joins the hand-made ones before the shuffle,
     so e.g. a "Cosmic Slither" is as likely to show up near the top as Glow Worm */
  TEMPLATES.forEach(T => SLIDES.push(genSlide(T)));
  { const rnd = Math.random; for (let i = SLIDES.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const tmp = SLIDES[i]; SLIDES[i] = SLIDES[j]; SLIDES[j] = tmp; } }
  for (let i = 1; i <= SLIDES.length; i++) if (Math.random() < 0.002) { SLIDES.splice(i, 0, ESSAY); break; } /* 0.2% per post */

  /* game links: fazegregpaul.com/chess opens Chess first. GitHub Pages has no /chess file, so 404.html
     sends the browser to /?g=chess and we put the nice path back in the address bar. */
  const slugOf = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const squash = t => slugOf(t).replace(/-/g, '');
  const sufKinds = {};
  TEMPLATES.forEach(T => T.suffix.forEach(x => { (sufKinds[x.toLowerCase()] = sufKinds[x.toLowerCase()] || []).push(T.kind); }));
  /* generated titles like "Sprint Drop" can be more than one game type, so their link adds the type: /sprint-drop-four */
  const linkOf = s => {
    let sl = slugOf(s.title);
    if (s.gen) { const suf = s.title.split(' ').pop().toLowerCase(); const ks = sufKinds[suf] || []; if (ks.length > 1 && ks[0] !== s.kind) sl += '-' + s.kind; }
    return sl;
  };
  const findLink = want => {
    const w = squash(want); if (!w) return null;
    if (w === 'essay' || w === squash(ESSAY.title)) { const k = SLIDES.indexOf(ESSAY); if (k >= 0) SLIDES.splice(k, 1); return ESSAY; }
    let i = SLIDES.findIndex(s => !s.gen && squash(s.title) === w);
    if (i >= 0) return SLIDES.splice(i, 1)[0];
    /* a generated game: adjective from a pack + suffix from a template (+ optional kind) */
    for (const pk of PACKS) for (const adj of pk.adj) for (const T of TEMPLATES) for (const suf of T.suffix) {
      const base = squash(adj + ' ' + suf);
      if (w !== base && w !== base + squash(T.kind)) continue;
      if (w === base && sufKinds[suf.toLowerCase()].length > 1 && sufKinds[suf.toLowerCase()][0] !== T.kind) continue;
      i = SLIDES.findIndex(s => s.gen && s.kind === T.kind && s.title === adj + ' ' + suf);
      return i >= 0 ? SLIDES.splice(i, 1)[0] : genSlide(T, pk, adj + ' ' + suf);
    }
    return null;
  };
  const webby = /^https?:$/.test(location.protocol);
  if (SOLO) { const s = SLIDES.find(x => x.kind === 'royale' && !x.gen); SLIDES.length = 0; SLIDES.push(s);
    try { const q = new URLSearchParams(location.search); q.delete('g'); if (webby && !inAppSolo()) history.replaceState(null, '', '/stormisle' + (q.toString() ? '?' + q.toString().replace(/=(&|$)/g, '$1') : '') + location.hash); } catch (_) {} }
  /* home-screen app: never change the address. iOS treats a different path as "leaving the app" and shows Safari's bars */
  let inApp = false; try { inApp = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; } catch (_) {}
  /* plain fazegregpaul.com stays plain until you scroll, so "Add to Home Screen" saves the homepage, not a game */
  let pathOn = false;
  const setPath = s => {
    if (SOLO) return;
    if (!webby || inApp || (s && !pathOn)) return;
    try {
      const q = new URLSearchParams(location.search); q.delete('g');
      const want = '/' + (s ? linkOf(s) : '') + (q.toString() ? '?' + q.toString().replace(/=(&|$)/g, '$1') : '');
      if (location.pathname + location.search !== want) history.replaceState(null, '', want + location.hash);
    } catch (_) {}
  };
  {
    let want = '';
    try { want = new URLSearchParams(location.search).get('g') || ''; } catch (_) {}
    if (!want && webby) want = decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, '').replace(/\.html$/, '')).replace(/^index$/, '');
    const s = want && !SOLO ? findLink(want) : null;
    if (s) { SLIDES.unshift(s); pathOn = true; } else setPath(null);
  }
  /* shuffled feed, but never the same type of game twice in a row (or within GAP posts); a linked game stays first */
  spreadFamilies(SLIDES, GAP, SLIDES.length && pathOn ? 1 : 0);

  const fixH = () => { try { const r = document.documentElement, pwa = navigator.standalone === true; r.classList.toggle('pwa', pwa); if (pwa) { const port = innerHeight >= innerWidth, sh = port ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height); r.style.setProperty('--apph', sh + 'px'); } } catch (_) {} };
  fixH(); window.addEventListener('resize', fixH); window.addEventListener('orientationchange', () => setTimeout(fixH, 250));
  const feed = document.getElementById('feed'), phone = document.getElementById('phone');
  const loadedFonts = {};
  const loadFonts = sk => [sk.font, sk.mono].forEach(f => {
    const m = f.match(/"([^"]+)"/); if (!m || loadedFonts[m[1]]) return; loadedFonts[m[1]] = 1;
    try { document.fonts.load('400 20px "' + m[1] + '"'); document.fonts.load('700 20px "' + m[1] + '"'); } catch (_) {}
  });
  const theme = sk => {
    const dark = lum(sk.bg[0]) < 0.5;
    phone.style.setProperty('--hdc', dark ? '#ffffff' : '#111111');
    phone.style.setProperty('--hdi', dark ? '#111111' : '#ffffff');
    phone.style.setProperty('--hdd', dark ? 'rgba(255,255,255,.72)' : 'rgba(0,0,0,.62)');
    try { if (window.matchMedia('(max-width:699px)').matches) { document.documentElement.style.background = sk.bg[1]; document.body.style.background = sk.bg[1]; document.documentElement.style.setProperty('--sbc', sk.bg[0]); const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.setAttribute('content', sk.bg[0]); } } catch (_) {}
  };
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) {
        const i = +e.target.dataset.i;
        if (i !== cur || !games[i].entered) { cur = i; games[i].entered = true; pendEnter = i; } /* enter() runs when the feed lands (feedJobs), not mid-swipe */
        { const g = SLIDES[i] && SLIDES[i].game; if (g && g._wake) g._wake(); } /* only if it fell asleep (very fast swiping); no-op otherwise */
        feed.querySelectorAll('.is-cur').forEach(x => x.classList.remove('is-cur')); e.target.classList.add('is-cur');
        settleSoon();
      }
    });
  }, { root: feed, threshold: [0.6] });
  /* heavy per-post work (canvas sleep/wake, theme colours, address bar, music, building posts ahead) waits until the
     feed stops moving, so it never lands in the middle of a swipe */
  let settleT = 0, settledAt = -1, pendEnter = -1, jobs = [], jobFor = -1, jobAt = 0;
  /* the light part (colours, address, music) runs right away; the heavy part (waking canvases near the post, building
     posts ahead) is queued and done one piece per frame while the feed is still, so it never lands as one big freeze */
  const settle = () => {
    settleT = 0; const i = cur;
    if (jobFor !== i) {
      jobFor = i; jobs = [];
      for (let k = 1; k <= WAKE; k++) [i + k, i - k].forEach(j => { const g = SLIDES[j] && SLIDES[j].game; if (g && g._wake && g._asleep) jobs.push(() => g._wake()); });
      jobs.push(() => { for (let j = 0; j < SLIDES.length; j++) { const g = SLIDES[j].game; if (g && g._sleep && Math.abs(j - cur) > WAKE) g._sleep(); } });
      for (let k = SLIDES.length; k <= i + 3; k++) jobs.push(() => ensureAhead(Math.min(SLIDES.length, cur + 3)));
    }
    { const g = SLIDES[i] && SLIDES[i].game; if (g && g._wake) g._wake(); }
    if (settledAt === i) return; settledAt = i;
    theme(SLIDES[i].sk);
    if (i !== 0) pathOn = true;
    setPath(SLIDES[i]);
    try { musicSwitch(i); } catch (_) {}
  };
  feedJobs = () => {
    if (fdrag) return;
    if (pendEnter === cur) { pendEnter = -1; const g = games[cur]; try { if (g && g.enter) g.enter(); } catch (e) { console.error(e); } }
    const now = performance.now();
    if (settledAt !== cur && feedLanded()) { clearTimeout(settleT); settle(); jobAt = now + 180; return; } /* let the new post's first frames run smooth first */
    if (jobs.length && jobFor === cur && now >= jobAt) { jobAt = now + 30; const j = jobs.shift(); try { j(); } catch (e) { console.error(e); } }
  };
  const settleSoon = () => { clearTimeout(settleT); settleT = setTimeout(() => { if (performance.now() - feedBusy < 120) settleSoon(); else settle(); }, 140); };
  feed.addEventListener('scroll', () => { feedBusy = performance.now(); if (settleT) settleSoon(); }, { passive: true });
  const WAKE = 2; /* slides within this many of the current one keep full-size canvases (canvas sleep) */
  /* saved games: bookmark button on the rail, "Saved" list at the top of search. Stored in localStorage (gregsnap_saved_v1) as [{l: link slug, t: title}], newest first */
  const FAV = { list: [],
    has(s) { const l = linkOf(s); return this.list.some(f => f.l === l); },
    toggle(s) { const l = linkOf(s), k = this.list.findIndex(f => f.l === l); if (k >= 0) this.list.splice(k, 1); else this.list.unshift({ l, t: s.title }); this.save(); return k < 0; },
    save() { try { localStorage.setItem('gregsnap_saved_v1', JSON.stringify(this.list)); } catch (_) {} } };
  try { const a = JSON.parse(localStorage.getItem('gregsnap_saved_v1') || '[]'); if (Array.isArray(a)) FAV.list = a.filter(f => f && typeof f.l === 'string' && typeof f.t === 'string'); } catch (_) {}
  const buildSlide = (s, i) => {
    const sk = s.sk; s.liked = false; s.game.sk = sk; loadFonts(sk);
    /* saves count: like TikTok, a fraction of the likes (roughly 6-16%), fixed once per post */
    if (s.saves == null) s.saves = (s.likes || 0) * (0.06 + Math.random() * 0.1);
    const el = document.createElement('section');
    el.className = 'slide'; el.dataset.i = i;
    const bgc = sk.bg[1], tagc = Math.abs(lum(sk.pal[0]) - lum(bgc)) > 0.3 ? sk.pal[0] : sk.fg;
    el.style.cssText = 'background:' + bgc + ';--sfg:' + sk.fg + ';--sdim:color-mix(in srgb,' + sk.fg + ' 84%,transparent);--stag:' + tagc + ';--sbgc:' + bgc +
      ';--capbg:color-mix(in srgb,' + bgc + ' 93%,transparent);--tfont:' + sk.font + ';--tfw:' + sk.tfw + ';--tsize:' + sk.tsize + 'px;--tcase:' + sk.tcase + ';--tls:' + sk.tls;
    el.innerHTML =
      '<div class="play"><canvas id="g' + i + '" class="' + (s.game.hold ? 'hold' : '') + '" aria-label="' + s.title + ' game"></canvas></div>' +
      '<aside class="rail">' +
        '<div class="av">' + s.handle[0].toUpperCase() + '</div>' +
        '<button type="button" class="rbtn like" data-act="like" aria-label="Like"><span class="ic">' + ICON.heart + '</span><span class="n">' + fmt(s.likes) + '</span></button>' +
        '<button type="button" class="rbtn" data-act="comment" aria-label="Comments"><span class="ic">' + ICON.chat + '</span><span class="n">' + fmt(s.comments) + '</span></button>' +
        (s === ESSAY ? '' : '<button type="button" class="rbtn sv' + (FAV.has(s) ? ' on' : '') + '" data-act="save" aria-label="' + (FAV.has(s) ? 'Saved' : 'Save game') + '"><span class="ic">' + ICON.save + '</span><span class="n">' + fmt(s.saves + (FAV.has(s) ? 6.9e6 : 0)) + '</span></button>') +
        '<button type="button" class="rbtn share" data-act="share" aria-label="Share"><span class="ic">' + ICON.share + '</span><span class="n">' + fmt(s.shares) + '</span></button>' +
        '<button type="button" class="rbtn dn" data-act="donate" aria-label="Donate galaxies"><span class="ic">' + SWIRL + '</span><span class="n">donate</span></button>' +
        '<button type="button" class="rbtn" data-act="next" aria-label="Next game"><span class="ic">' + ICON.down + '</span><span class="n">next</span></button>' +
      '</aside>' +
      '<footer class="cap">' +
        '<div class="who"><span>@' + s.handle + '</span><button type="button" class="follow" data-act="follow">Follow</button></div>' +
        '<div class="ttl">' + s.title + '</div>' +
        '<p class="desc">' + s.desc + ' <span class="tag">' + s.tags + '</span></p>' +
        '<div class="music"><span>&#9835;</span><div class="mq"><span>' + s.music + '</span></div></div>' +
        '<div class="gp">a Greg Paul production</div>' +
      '</footer>';
    const av = el.querySelector('.av'); av.style.background = sk.pal[0]; av.style.color = onC(sk.pal[0]);
    feed.appendChild(el);
    const cv = el.querySelector('canvas');
    s.game._asleep = Math.abs(i - cur) > WAKE;
    mount(cv, s.game);
    if (s.game.bind) s.game.bind(cv);
    if (!s.game.hold) feedSwipe(cv);
    io.observe(el);
  };
  SLIDES.forEach(buildSlide);
  theme(SLIDES[0].sk);
  if (/[?&]debug/.test(location.search)) window.__gs = { games, SLIDES, SKINS, ensureAhead, get cur() { return cur; }, get skit() { return SKIT; } };

  /* feed scrolling (deliberate only). Game canvases never scroll the page natively (touch-action:none), so taps and small
     drags in a game can't move the feed by accident. On tap games (not .hold) a clear vertical swipe drags the feed with
     your finger and moves one post if it went far enough or fast enough; .hold games keep every touch (scroll on the caption/rail). */
  let fdrag = null, snapT = 0;
  feedLanded = () => { if (fdrag) return false; const h = feed.clientHeight; return h > 0 && Math.abs(feed.scrollTop - cur * h) < 1.5; };
  const unsnap = () => { clearTimeout(snapT); feed.style.scrollSnapType = 'none'; };
  /* glide: the feed's own ease-out to post n, started in the same frame as the release. The browser's smooth scrollTo
     (used before) sat still for ~80ms after you let go in the home-screen app on iPhones before it started moving.
     v = finger speed in px/ms (positive = finger moving down); a flick hands its speed over so there's no jolt.
     Snap stays off while gliding and comes back once the feed sits exactly on the post. */
  let glideRaf = 0;
  const glide = (n, v) => {
    cancelAnimationFrame(glideRaf); glideRaf = 0; unsnap();
    const h = feed.clientHeight, to = n * h, from = feed.scrollTop, dist = to - from, sv = -(v || 0);
    const T = Math.sign(sv) === Math.sign(dist) && Math.abs(sv) > 0.1 ? clamp(3 * Math.abs(dist) / Math.abs(sv), 140, 380) : clamp(200 + Math.abs(dist) / Math.max(1, h) * 160, 200, 360);
    const t0 = performance.now() - 8;
    const step = () => {
      glideRaf = 0; if (fdrag && fdrag.on) return; /* grabbed again mid-glide: the finger takes over */
      const k = Math.min(1, (performance.now() - t0) / T), e = 1 - Math.pow(1 - k, 3);
      feedBusy = performance.now(); feed.scrollTop = k >= 1 ? to : from + dist * e;
      if (k < 1) glideRaf = requestAnimationFrame(step); else if (!(fdrag && fdrag.on)) feed.style.scrollSnapType = '';
    };
    step();
  };
  function feedSwipe(cv) {
    cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || paused) return; if (fdrag) { fdrag.multi = true; return; } fdrag = { id: e.pointerId, cv, x: e.clientX, y: e.clientY, t: performance.now(), top: feed.scrollTop, i0: cur, on: false, multi: false }; });
    cv.addEventListener('pointermove', e => {
      const d = fdrag; if (!d || d.id !== e.pointerId || d.multi) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.on) { if (Math.abs(dy) > 18 && Math.abs(dy) > Math.abs(dx) * 1.4) { d.on = true; unsnap(); try { cv.dispatchEvent(new PointerEvent('pointercancel', { pointerId: e.pointerId, pointerType: e.pointerType, bubbles: true })); } catch (_) {} d.y = e.clientY - Math.sign(dy) * 18; } else return; }
      feedBusy = performance.now(); d.want = Math.max(0, d.top - (e.clientY - d.y)); if (!d.raf) d.raf = requestAnimationFrame(() => { d.raf = 0; if (fdrag === d) feed.scrollTop = d.want; }); d.lastY = e.clientY; const nt = performance.now(); (d.hist || (d.hist = [])).push([nt, e.clientY]); while (d.hist.length > 2 && nt - d.hist[1][0] > 110) d.hist.shift();
    });
    const end = e => {
      const d = fdrag; if (!d || d.id !== e.pointerId || !e.isTrusted) return; fdrag = null; if (!d.on) return;
      const dy = (d.lastY != null ? d.lastY : e.clientY) - d.y, h = feed.clientHeight, H = d.hist || [], o = H[0], q = H[H.length - 1], v = o && q && q[0] > o[0] ? (q[1] - o[1]) / Math.max(16, q[0] - o[0]) : 0;
      const dir = dy < -h * 0.16 || (v < -0.35 && dy < -30) ? 1 : dy > h * 0.16 || (v > 0.35 && dy > 30) ? -1 : 0;
      const n = Math.max(0, d.i0 + dir); glide(n, v); ensureAhead(n);
    };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  }
  /* keep the current post lined up when the feed changes size (iOS address bar, keyboard, rotation); otherwise the
     snap could land several posts away, which looked like the feed scrolling on its own */
  { let lh = 0; try { new ResizeObserver(() => { const h = feed.clientHeight; if (!h || h === lh) return; lh = h; if (fdrag) return; const k = cur; feed.scrollTo({ top: k * h }); requestAnimationFrame(() => feed.scrollTo({ top: k * h })); }).observe(feed); } catch (_) {} }
  /* mouse wheel / trackpad: one post per gesture, momentum can't skip posts or nudge the feed */
  { let acc = 0, lock = 0, last = 0;
    feed.addEventListener('wheel', e => {
      if (e.defaultPrevented || e.ctrlKey) return; const ess = e.target.closest && e.target.closest('.essay'); if (ess && ess.scrollHeight > ess.clientHeight + 2) return;
      e.preventDefault(); const now = performance.now(), dy = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
      if (now - last > 220) { acc = 0; lock = 0; } last = now; if (lock) return; acc += dy;
      if (Math.abs(acc) > 60) { const d = acc > 0 ? 1 : -1; acc = 0; lock = 1; go(d); }
    }, { passive: false });
  }
  const go = d => {
    const n = Math.max(0, cur + d);
    ensureAhead(n);
    glide(n, 0);
  };

